"""
Threadform garment builder, run inside Blender 4.5:

    blender -b -P tools/garments/build.py -- [--only tee,boxy] [--edge 1.0] [--frames 200] [--preview] [--no-export] [--reuse]

For each garment in src/data/garment-spec.json this drafts a flat sewing pattern in centimetres
(front and back panels with the neckline, armhole, cuff and hem lines, and for a hooded garment the
hood and the pocket), meshes it with a constrained Delaunay triangulation, welds the pieces along
their seams and lets Blender's cloth solver hang the result on a hanger. The flat pattern stays the
cloth's rest shape, so every fold comes from the simulation. The settled garment is exported as GLB
with ambient occlusion baked into vertex colours and three UV sets: cloth scale, a panel atlas for
prints and a sleeve chart. tools/garments/pack.mjs then compresses the files for the web.

What the cloth meets while it settles: the hanger, an invisible slim form that gives the body a worn
garment's depth, the hook (for a hood to go round), and a block in front and behind that stand for
the neighbours on a full rail. `--preview` renders each garment from six sides into
.qa/threadform-garments; `--reuse` skips the simulation when its cached result is there.

Coordinates: pattern x to the wearer's left, pattern y up from the hem. In the exported file the
rail the hanger hooks onto is the origin, y is up, the front of the garment faces +z, units are metres.
"""

import json
import math
import os
import random
import sys
import time

import bmesh
import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.geometry import delaunay_2d_cdt

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.abspath(os.path.join(HERE, "..", ".."))
REPO = os.path.abspath(os.path.join(SITE, "..", ".."))
SPEC = json.load(open(os.path.join(SITE, "src", "data", "garment-spec.json"), encoding="utf-8"))
OUT_MODELS = os.path.join(SITE, "public", "models")
OUT_MANIFEST = os.path.join(SITE, "src", "data", "garment-models.json")
OUT_PREVIEW = os.path.join(REPO, ".qa", "threadform-garments")

CM = 0.01
# Seams that join the front layer to the back layer, and every edge that is welded at all.
SEAMS = {"side", "under", "sleevetop", "shoulder", "band", "hoodoutline"}
WELDS = SEAMS | {"hoodneck", "hoodjoin"}
REGIONS = ["body", "sleeve", "collar", "cuff", "hemband", "hood", "pocket"]


def arguments():
	argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
	options = {"only": None, "edge": 0.0, "frames": 0, "preview": False, "export": True, "seed": 7, "reuse": False, "tag": ""}
	index = 0
	while index < len(argv):
		arg = argv[index]
		if arg == "--only":
			options["only"] = argv[index + 1].split(",")
			index += 1
		elif arg == "--tag":
			options["tag"] = argv[index + 1]
			index += 1
		elif arg == "--edge":
			options["edge"] = float(argv[index + 1])
			index += 1
		elif arg in ("--frames", "--seed"):
			options[arg[2:]] = int(argv[index + 1])
			index += 1
		elif arg == "--preview":
			options["preview"] = True
		elif arg == "--reuse":
			options["reuse"] = True
		elif arg == "--no-export":
			options["export"] = False
		index += 1
	return options


# ---------------------------------------------------------------- 2D helpers (centimetres)


def resample(points, spacing):
	"""Resamples a polyline to roughly `spacing`, keeping both end points exactly."""
	lengths = [math.dist(points[i], points[i + 1]) for i in range(len(points) - 1)]
	total = sum(lengths)
	count = max(1, round(total / spacing))
	out = []
	segment = 0
	walked = 0.0
	for step in range(count + 1):
		target = total * step / count
		while segment < len(lengths) - 1 and walked + lengths[segment] < target - 1e-9:
			walked += lengths[segment]
			segment += 1
		t = 0.0 if lengths[segment] == 0 else min(1.0, max(0.0, (target - walked) / lengths[segment]))
		a, b = points[segment], points[segment + 1]
		out.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
	out[0] = tuple(points[0])
	out[-1] = tuple(points[-1])
	return out


def bezier(a, control, b, steps=32):
	return [
		((1 - t) ** 2 * a[0] + 2 * (1 - t) * t * control[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * control[1] + t * t * b[1])
		for t in (i / steps for i in range(steps + 1))
	]


def cubic(a, b, c, d, steps=32):
	out = []
	for i in range(steps + 1):
		t = i / steps
		k = ((1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t * t, t**3)
		out.append((k[0] * a[0] + k[1] * b[0] + k[2] * c[0] + k[3] * d[0], k[0] * a[1] + k[1] * b[1] + k[2] * c[1] + k[3] * d[1]))
	return out


def quarter_ellipse(start, centre_y, steps=48):
	"""From `start` on the right, down and round to the centre line at height `centre_y`."""
	rx, ry = start[0], start[1] - centre_y
	return [(rx * math.cos(t), start[1] - ry * math.sin(t)) for t in (math.pi / 2 * i / steps for i in range(steps + 1))]


def mirrored(points):
	return [(-x, y) for x, y in reversed(points)]


def inside(points, polygon):
	"""Even-odd point in polygon test for an (n, 2) array."""
	x, y = points[:, 0], points[:, 1]
	result = np.zeros(len(points), dtype=bool)
	px, py = polygon[:, 0], polygon[:, 1]
	j = len(polygon) - 1
	for i in range(len(polygon)):
		crosses = ((py[i] > y) != (py[j] > y)) & (x < (px[j] - px[i]) * (y - py[i]) / (py[j] - py[i] + 1e-12) + px[i])
		result ^= crosses
		j = i
	return result


def distance_to(points, line):
	"""Distance from each of (n, 2) points to a polyline, in chunks to keep memory flat."""
	line = np.asarray(line, dtype=np.float64)
	a, b = line[:-1], line[1:]
	ab = b - a
	denominator = (ab * ab).sum(-1) + 1e-12
	out = np.empty(len(points))
	for start in range(0, len(points), 1500):
		chunk = points[start : start + 1500]
		ap = chunk[:, None, :] - a[None, :, :]
		t = np.clip((ap * ab[None]).sum(-1) / denominator[None], 0, 1)
		nearest = a[None] + t[..., None] * ab[None]
		out[start : start + 1500] = np.sqrt(((chunk[:, None, :] - nearest) ** 2).sum(-1)).min(1)
	return out


# ---------------------------------------------------------------- the pattern


class Draft:
	"""Key points and lines of one garment's flat pattern, right half (x >= 0), in centimetres."""

	def __init__(self, spec):
		self.spec = spec
		self.W = spec["halfChest"]
		self.L = spec["length"]
		collar = spec["collar"]
		self.hx = spec["neckHalf"] + collar
		self.slope = spec["shoulderDrop"] / (spec["halfShoulder"] - self.hx)
		self.HPS = (self.hx, self.L)
		self.SP = (spec["halfShoulder"], self.L - spec["shoulderDrop"])
		self.NP = (spec["neckHalf"], self.L + collar * self.slope)
		angle = math.radians(spec["sleeveAngle"])
		self.along = (math.cos(angle), -math.sin(angle))
		self.across = (-math.sin(angle), -math.cos(angle))
		length, opening = spec["sleeveLength"], spec["sleeveOpening"]
		self.ST = (self.SP[0] + length * self.along[0], self.SP[1] + length * self.along[1])
		self.SB = (self.ST[0] + opening * self.across[0], self.ST[1] + opening * self.across[1])
		self.U = (self.W, self.SP[1] - spec["armhole"])
		cuff = spec["cuff"]
		if cuff > 0:
			self.CT = (self.ST[0] - cuff * self.along[0], self.ST[1] - cuff * self.along[1])
			under = math.dist(self.U, self.SB)
			t = 1 - cuff / under
			self.CB = (self.U[0] + (self.SB[0] - self.U[0]) * t, self.U[1] + (self.SB[1] - self.U[1]) * t)
		self.hood = spec["hood"] or None
		if self.hood:
			self.CF = (0.0, self.L - spec["neckDropFront"])
			self.top = (0.0, self.L + self.hood["height"])
			self.slit = (0.0, self.CF[1] + self.hood["opening"])

	def neck(self, panel):
		drop = self.spec["neckDropFront" if panel == "front" else "neckDropBack"]
		return quarter_ellipse(self.NP, self.L - drop)

	def collar_line(self, panel):
		drop = self.spec["neckDropFront" if panel == "front" else "neckDropBack"]
		return quarter_ellipse(self.HPS, self.L - drop - self.spec["collar"] * 0.95)

	def armhole(self):
		control = (self.SP[0] - 2.6, self.U[1] + 5.5)
		return bezier(self.SP, control, self.U)

	def hood_outline(self):
		"""Right half of the hood's outline, from the high point of the shoulder up and over to the
		top centre. The hood is drafted as it lies flat on a table: a back layer and a front layer in
		the plane of the body, joined round this outline, the front layer split by the face opening."""
		hood = self.hood
		widest = self.L + hood["height"] * 0.42
		rise = widest - self.L
		lower = cubic(self.HPS, (self.hx + (hood["halfWidth"] - self.hx) * 0.55, self.L + rise * 0.45), (hood["halfWidth"], widest - rise * 0.45), (hood["halfWidth"], widest), 20)
		crown = self.top[1] - widest
		upper = [(hood["halfWidth"] * math.cos(t) ** (2 / 2.4), widest + crown * math.sin(t) ** (2 / 2.4)) for t in (math.pi / 2 * i / 40 for i in range(1, 41))]
		upper[-1] = self.top
		return lower + upper

	def hood_opening(self):
		"""Edge of the face opening on the right front piece, from the centre front up to where the
		two front pieces are joined again."""
		span = self.slit[1] - self.CF[1]
		edge = [(self.hood["openHalf"] * math.sin(math.pi * t), self.CF[1] + span * t) for t in (i / 40 for i in range(41))]
		edge[0], edge[-1] = self.CF, self.slit
		return edge

	def pocket_pieces(self):
		"""Right half of the kangaroo pocket as its four edges, from the top centre round to the
		bottom centre. The second one is the slanted hand opening."""
		pocket = self.spec["pocket"]
		corner, low = (pocket["halfTop"], pocket["top"]), (pocket["halfBottom"], pocket["openingLow"])
		opening = bezier(corner, (corner[0] + (low[0] - corner[0]) * 0.3, low[1] + (corner[1] - low[1]) * 0.25), low, 16)
		return [[(0.0, pocket["top"]), corner], opening, [low, (pocket["halfBottom"], pocket["bottom"])], [(pocket["halfBottom"], pocket["bottom"]), (0.0, pocket["bottom"])]]

	def boundary(self, panel):
		"""Right half boundary as (tag, polyline) pieces, counter clockwise from the hem centre."""
		spec = self.spec
		pieces = [("hem", [(0, 0), (self.W, 0)])]
		if spec["hemBand"] > 0:
			pieces += [("side", [(self.W, 0), (self.W, spec["hemBand"])]), ("side", [(self.W, spec["hemBand"]), self.U])]
		else:
			pieces.append(("side", [(self.W, 0), self.U]))
		if spec["cuff"] > 0:
			pieces += [("under", [self.U, self.CB]), ("under", [self.CB, self.SB])]
		else:
			pieces.append(("under", [self.U, self.SB]))
		pieces.append(("cuffedge", [self.SB, self.ST]))
		if spec["cuff"] > 0:
			pieces += [("sleevetop", [self.ST, self.CT]), ("sleevetop", [self.CT, self.SP])]
		else:
			pieces.append(("sleevetop", [self.ST, self.SP]))
		pieces.append(("shoulder", [self.SP, self.HPS]))
		if spec["collar"] > 0:
			pieces.append(("band", [self.HPS, self.NP]))
		pieces.append(("hoodneck" if self.hood else "neck", self.neck(panel)))
		return pieces

	def sleeve_coordinates(self, x, y):
		"""Distance along the sleeve from the shoulder point and distance below its top line."""
		dx, dy = abs(x) - self.SP[0], y - self.SP[1]
		return dx * self.along[0] + dy * self.along[1], dx * self.across[0] + dy * self.across[1]


def close_loop(pieces, symmetric):
	"""Joins (tag, sampled polyline) pieces into one closed loop of points and their tags. A
	symmetric loop is given as its right half, counter clockwise from the centre line."""
	loop, tags = [], []

	def extend(tag, points):
		for point in points:
			key = (round(point[0], 5), round(point[1], 5))
			if loop and (round(loop[-1][0], 5), round(loop[-1][1], 5)) == key:
				tags[-1].add(tag)
				continue
			loop.append(point)
			tags.append({tag})

	for tag, points in pieces:
		extend(tag, points)
	if symmetric:
		for tag, points in reversed(pieces):
			extend(tag, mirrored(points))
	if (round(loop[0][0], 5), round(loop[0][1], 5)) == (round(loop[-1][0], 5), round(loop[-1][1], 5)):
		tags[0] |= tags[-1]
		loop.pop()
		tags.pop()
	return loop, tags


def triangulate(loop, tags, lines, edge, rng):
	"""Constrained Delaunay mesh of a closed loop: `lines` stay edges, interior points sit on a
	jittered triangular grid. Returns points, triangles and the boundary tags of every point."""
	vectors = [Vector(point) for point in loop]
	lookup = {(round(x, 5), round(y, 5)): index for index, (x, y) in enumerate(loop)}
	constraints = []
	for line in lines:
		ids = []
		for point in line:
			key = (round(point[0], 5), round(point[1], 5))
			if key not in lookup:
				lookup[key] = len(vectors)
				vectors.append(Vector(point))
			ids.append(lookup[key])
		constraints += [(ids[i], ids[i + 1]) for i in range(len(ids) - 1) if ids[i] != ids[i + 1]]

	polygon = np.array(loop)
	low, high = polygon.min(0), polygon.max(0)
	candidates = []
	row_height = edge * math.sqrt(3) / 2
	rows = int((high[1] - low[1]) / row_height) + 2
	columns = int((high[0] - low[0]) / edge) + 2
	for row in range(rows):
		for column in range(columns):
			x = low[0] + (column + (0.5 if row % 2 else 0)) * edge + rng.uniform(-0.13, 0.13) * edge
			y = low[1] + row * row_height + rng.uniform(-0.13, 0.13) * edge
			candidates.append((x, y))
	candidates = np.array(candidates)
	keep = inside(candidates, polygon) & (distance_to(candidates, loop + [loop[0]]) > 0.62 * edge)
	for line in lines:
		keep &= distance_to(candidates, line) > 0.58 * edge
	vectors += [Vector((float(x), float(y))) for x, y in candidates[keep]]

	out_points, _, out_faces, origins, _, _ = delaunay_2d_cdt(vectors, constraints, [list(range(len(loop)))], 1, 1e-6, True)
	used = sorted({index for face in out_faces for index in face})
	remap = {old: new for new, old in enumerate(used)}
	points = np.array([[out_points[i].x, out_points[i].y] for i in used])
	triangles = np.array([[remap[i] for i in face] for face in out_faces if len(face) == 3])
	point_tags = [set() for _ in used]
	for old in used:
		for origin in origins[old]:
			if origin < len(loop):
				point_tags[remap[old]] |= tags[origin]
	return points, triangles, point_tags


def mesh_panel(draft, panel, edge, seed):
	"""Triangulates one body panel. Returns points, triangles, per point tags and per triangle region."""
	rng = random.Random(seed)
	spec = draft.spec
	loop, tags = close_loop([(tag, resample(line, edge)) for tag, line in draft.boundary(panel)], True)

	lines = []
	if spec["collar"] > 0:
		half = resample(draft.collar_line(panel), edge)
		lines.append(half + mirrored(half)[1:])
	arm = resample(draft.armhole(), edge)
	lines += [arm, mirrored(arm)]
	if spec["cuff"] > 0:
		cuff = resample([draft.CT, draft.CB], edge)
		lines += [cuff, mirrored(cuff)]
	if spec["hemBand"] > 0:
		lines.append(resample([(-draft.W, spec["hemBand"]), (draft.W, spec["hemBand"])], edge))
	pocket = None
	if panel == "front" and spec.get("pocket"):
		half = []
		for piece in draft.pocket_pieces():
			half += resample(piece, edge)[1 if half else 0 :]
		lines += [half, mirrored(half)]
		pocket = np.array(half + mirrored(half)[1:-1])

	points, triangles, point_tags = triangulate(loop, tags, lines, edge, rng)
	centroids = points[triangles].mean(1)
	region = np.zeros(len(triangles), dtype=np.int32)
	arm_half = draft.armhole()
	pieces = dict()
	for tag, line in draft.boundary(panel):
		pieces.setdefault(tag, []).extend(line)
	sleeve_polygon = np.array(arm_half + pieces["under"][1:] + [draft.ST] + pieces["sleevetop"][1:])
	mirrored_centroids = np.abs(centroids) * [1, 0] + centroids * [0, 1]
	region[inside(mirrored_centroids, sleeve_polygon)] = REGIONS.index("sleeve")
	if spec["cuff"] > 0:
		region[inside(mirrored_centroids, np.array([draft.CT, draft.CB, draft.SB, draft.ST]))] = REGIONS.index("cuff")
	if spec["hemBand"] > 0:
		region[(centroids[:, 1] < spec["hemBand"]) & (region == 0)] = REGIONS.index("hemband")
	if spec["collar"] > 0:
		neck = draft.neck(panel)
		outer = draft.collar_line(panel)
		band = neck + mirrored(neck)[1:] + [(-draft.hx, draft.L)] + [(-x, y) for x, y in outer[1:]] + list(reversed(outer))[1:]
		region[inside(centroids, np.array(band))] = REGIONS.index("collar")
	if pocket is not None:
		region[inside(centroids, pocket) & (region == 0)] = REGIONS.index("pocket")
	return {"points": points, "triangles": triangles, "tags": point_tags, "region": region}


def mesh_hood(draft, edge, seed):
	"""Triangulates the hood: its back layer, then the right and left pieces of its front layer.
	Edges shared with the body or between the pieces are sampled once, so they weld exactly."""
	rng = random.Random(seed)
	neck_front, neck_back = resample(draft.neck("front"), edge), resample(draft.neck("back"), edge)
	outline = resample(draft.hood_outline(), edge)
	opening = resample(draft.hood_opening(), edge)
	join = resample([draft.slit, draft.top], edge)

	def piece(pieces, symmetric):
		loop, tags = close_loop(pieces, symmetric)
		points, triangles, point_tags = triangulate(loop, tags, [], edge, rng)
		return {"points": points, "triangles": triangles, "tags": point_tags, "region": np.full(len(triangles), REGIONS.index("hood"), dtype=np.int32)}

	back = piece([("hoodneck", neck_back[::-1]), ("hoodoutline", outline)], True)
	right = piece([("hoodneck", neck_front[::-1]), ("hoodoutline", outline), ("hoodjoin", join[::-1]), ("opening", opening[::-1])], False)
	left = {"points": right["points"] * [-1, 1], "triangles": right["triangles"][:, ::-1].copy(), "tags": right["tags"], "region": right["region"]}
	return back, right, left


# ---------------------------------------------------------------- hanger


def hanger_top(x):
	"""Height of the top of the hanger bar in centimetres, the rail being zero."""
	h = SPEC["hanger"]
	tan = math.tan(math.radians(h["slopeDeg"]))
	return -h["hookHeight"] - tan * (math.sqrt(x * x + h["apexRadius"] ** 2) - h["apexRadius"])


def sweep(name, stations, around=20):
	"""A closed tube through (x, centre height, half depth, half height) stations in centimetres.
	Blender axes: x across, y to the back, z up; metres."""
	mesh = bpy.data.meshes.new(name)
	bm = bmesh.new()
	loops = [
		[bm.verts.new((x * CM, math.sin(a) * depth * CM, (centre + math.cos(a) * height) * CM)) for a in (2 * math.pi * k / around for k in range(around))]
		for x, centre, depth, height in stations
	]
	for a, b in zip(loops, loops[1:]):
		for k in range(around):
			bm.faces.new((a[k], a[(k + 1) % around], b[(k + 1) % around], b[k]))
	bm.faces.new(list(reversed(loops[0])))
	bm.faces.new(loops[-1])
	bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
	bm.to_mesh(mesh)
	bm.free()
	obj = bpy.data.objects.new(name, mesh)
	bpy.context.scene.collection.objects.link(obj)
	for polygon in mesh.polygons:
		polygon.use_smooth = True
	return obj


def build_hanger(name, rings=96, inset=0.0):
	"""The hanger bar: a swept ellipse, slim where it shows through the neck opening and broad
	under the shoulders, with blunt rounded ends. A thin or tapered end slips between the cloth's
	vertices and the shoulder falls off the hanger, so the ends stay nearly as thick as the bar.
	`inset` shrinks the section by that many centimetres: the bar the site shows sits just inside
	the one the cloth was draped over."""
	h = SPEC["hanger"]
	reach = h["halfWidth"] - inset
	stations = []
	for ring in range(rings + 1):
		x = (ring / rings * 2 - 1) * reach
		tip = min(1.0, (reach - abs(x)) / 1.6)
		scale = math.sqrt(max(0.0, 1 - (1 - tip) ** 2)) * 0.84 + 0.16
		broad = min(1.0, max(0.0, (abs(x) - h["neckHalf"]) / h["neckBlend"]))
		depth = (h["neckDepth"] + (h["halfDepth"] - h["neckDepth"]) * broad * broad * (3 - 2 * broad) - inset) * scale
		stations.append((x, hanger_top(x) - h["halfHeight"], depth, (h["halfHeight"] - inset) * scale))
	return sweep(name, stations)


def build_body_form(name, draft, y_offset, depth, rings=44, around=40):
	"""An invisible slim form inside the body. A garment on a bare hanger hangs as two flat sheets,
	and a rack of flat sheets seen side-on reads as paper; shops steam and pad theirs. The form
	gives the body a worn garment's depth while the cloth still drapes and folds around it."""
	bottom, top = 4.0, draft.SP[1] - 6.0
	half_width = draft.W * 0.8
	bm = bmesh.new()
	loops = []
	for ring in range(rings + 1):
		y = bottom + (top - bottom) * ring / rings
		low, high = min(1.0, (y - bottom) / 10.0), min(1.0, (top - y) / 12.0)
		rounding = math.sqrt(1 - (1 - low) ** 2) * math.sqrt(1 - (1 - high) ** 2)
		a = half_width * (0.82 + 0.18 * rounding)
		b = max(0.05, depth * rounding)
		loop = []
		for step in range(around):
			angle = math.tau * step / around
			c, s = math.cos(angle), math.sin(angle)
			x = a * math.copysign(abs(c) ** (2 / 2.6), c)
			d = b * math.copysign(abs(s) ** (2 / 2.6), s)
			loop.append(bm.verts.new((x * CM, d * CM, (y + y_offset) * CM)))
		loops.append(loop)
	for lower, upper in zip(loops, loops[1:]):
		for step in range(around):
			following = (step + 1) % around
			bm.faces.new((lower[step], lower[following], upper[following], upper[step]))
	bm.faces.new(loops[0])
	bm.faces.new(loops[-1])
	bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
	mesh = bpy.data.meshes.new(name)
	bm.to_mesh(mesh)
	bm.free()
	obj = bpy.data.objects.new(name, mesh)
	bpy.context.scene.collection.objects.link(obj)
	return obj


def build_wall(name, near, far):
	"""A block from depth `near` to depth `far` in centimetres, wider and taller than any garment."""
	low, high = min(near, far), max(near, far)
	bm = bmesh.new()
	corners = [bm.verts.new((x * CM, y * CM, z * CM)) for z in (-130, 30) for y in (low, high) for x in (-110, 110)]
	for a, b, c, d in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)):
		bm.faces.new((corners[a], corners[b], corners[c], corners[d]))
	bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
	mesh = bpy.data.meshes.new(name)
	bm.to_mesh(mesh)
	bm.free()
	obj = bpy.data.objects.new(name, mesh)
	bpy.context.scene.collection.objects.link(obj)
	return obj


def build_stem(name, around=16, rings=14):
	"""What a hood has to pass round: the hook's stem, and above it the room the hook itself takes.
	Wider than the wire, which is too thin for cloth to collide with reliably."""
	h = SPEC["hanger"]
	low, high, wide = hanger_top(0) - 0.5, h["railRadius"] + 1.4, h["railRadius"] + 0.9
	bm = bmesh.new()
	loops = []
	for ring in range(rings + 1):
		z = low + (high - low) * ring / rings
		t = min(1.0, max(0.0, (z + 4.5) / 2.5))
		radius = 0.8 + (wide - 0.8) * t * t * (3 - 2 * t)
		loops.append([bm.verts.new((math.cos(a) * radius * CM, math.sin(a) * radius * CM, z * CM)) for a in (math.tau * k / around for k in range(around))])
	for lower, upper in zip(loops, loops[1:]):
		for k in range(around):
			bm.faces.new((lower[k], lower[(k + 1) % around], upper[(k + 1) % around], upper[k]))
	bm.faces.new(loops[0])
	bm.faces.new(loops[-1])
	bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
	mesh = bpy.data.meshes.new(name)
	bm.to_mesh(mesh)
	bm.free()
	obj = bpy.data.objects.new(name, mesh)
	bpy.context.scene.collection.objects.link(obj)
	return obj


def build_hook(name, around=10):
	"""The wire hook from the bar's apex up and over the rail."""
	h = SPEC["hanger"]
	radius = h["railRadius"] + 0.32
	path = [(0, -h["hookHeight"] - 0.4), (0, -h["hookHeight"] + 2.2), (0.05, -radius - 2.0), (0.5, -radius - 0.9)]
	start, end = math.radians(-52), math.radians(205)
	path += [(radius * math.cos(a), radius * math.sin(a)) for a in (start + (end - start) * k / 26 for k in range(27))]
	smooth = []
	for i in range(len(path) - 1):
		p0, p1, p2, p3 = path[max(i - 1, 0)], path[i], path[i + 1], path[min(i + 2, len(path) - 1)]
		for step in range(4):
			t = step / 4
			smooth.append(
				tuple(
					0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t**3)
					for k in range(2)
				)
			)
	smooth.append(path[-1])
	wire = 0.24
	mesh = bpy.data.meshes.new(name)
	bm = bmesh.new()
	loops = []
	for i, point in enumerate(smooth):
		before, after = smooth[max(i - 1, 0)], smooth[min(i + 1, len(smooth) - 1)]
		tangent = Vector((after[0] - before[0], 0, after[1] - before[1])).normalized()
		side = Vector((0, 1, 0))
		normal = side.cross(tangent).normalized()
		centre = Vector((point[0] * CM, 0, point[1] * CM))
		loops.append([bm.verts.new(centre + (normal * math.cos(a) + side * math.sin(a)) * wire * CM) for a in (2 * math.pi * k / around for k in range(around))])
	for a, b in zip(loops, loops[1:]):
		for k in range(around):
			bm.faces.new((a[k], a[(k + 1) % around], b[(k + 1) % around], b[k]))
	bm.faces.new(list(reversed(loops[0])))
	bm.faces.new(loops[-1])
	bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
	bm.to_mesh(mesh)
	bm.free()
	obj = bpy.data.objects.new(name, mesh)
	bpy.context.scene.collection.objects.link(obj)
	for polygon in mesh.polygons:
		polygon.use_smooth = True
	return obj


# ---------------------------------------------------------------- the garment


FABRICS = {
	# Blender cloth units; tuned by eye against heavyweight cotton jersey and brushed fleece.
	# `ease` is how much of its compression stiffness a stiff cloth starts with, see below.
	"jersey": {"mass": 0.11, "tension": 42, "shear": 16, "bending": 0.28, "thickness": 0.19},
	"fleece": {"mass": 0.17, "tension": 48, "shear": 20, "bending": 0.95, "thickness": 0.36, "ease": 0.1},
}
# Air damping for the jersey, scaled with weight for other cloth so every garment settles alike.
AIR_DAMPING = 20.0
# Half depth of the body form, in centimetres.
BODY_DEPTH = 4.2


def material(name, colour):
	existing = bpy.data.materials.get(name)
	if existing:
		return existing
	mat = bpy.data.materials.new(name)
	mat.use_nodes = True
	shader = mat.node_tree.nodes.get("Principled BSDF")
	shader.inputs["Base Color"].default_value = (*colour, 1)
	shader.inputs["Roughness"].default_value = 0.9
	return mat


HOOD_LEAN = math.radians(65)


def build_garment(garment_id, options):
	spec = SPEC["garments"][garment_id]
	draft = Draft(spec)
	edge = options["edge"]
	fabric = FABRICS[spec["fabric"]]
	pieces = [{"sign": sign, "hood": None, **mesh_panel(draft, name, edge, options["seed"] + offset)} for offset, (sign, name) in enumerate(((1, "front"), (-1, "back")))]
	hood_lines, hinge = [], math.inf
	if draft.hood:
		back, right, left = mesh_hood(draft, edge, options["seed"] + 2)
		pieces += [{"sign": -1, "hood": "back", **back}, {"sign": 1, "hood": "front", **right}, {"sign": 1, "hood": "front", **left}]
		outline = np.array(draft.hood_outline())
		hood_lines = [outline, outline * [-1, 1]]
		# The hood starts folded back over the hanger, so it falls behind the garment as a hood
		# does, with the hook passing through the face opening.
		hinge = hanger_top(0) + 0.9

	# Weld: points on a welded edge are shared by the pieces that meet there, everything else
	# belongs to one piece. Where the front layer meets the back layer the two start touching,
	# away from those seams they start a little apart.
	seam_lines = [np.array(line) for tag, line in draft.boundary("front") if tag in SEAMS]
	seam_lines += [line * [-1, 1] for line in list(seam_lines)]
	shared, positions, pattern = {}, [], []
	triangles, face_panel, face_region = [], [], []
	corner_pattern = []
	vertex_seam_distance, vertex_side, hood_front = [], [], []
	y_offset = hanger_top(draft.hx) + 0.6 - draft.L
	for piece in pieces:
		sign, points = piece["sign"], piece["points"]
		distance = np.full(len(points), 1e9)
		for line in hood_lines if piece["hood"] else seam_lines:
			distance = np.minimum(distance, distance_to(points, line))
		lift = np.zeros(len(points))
		if piece["hood"]:
			neck = np.array(draft.neck(piece["hood"]))
			lift = np.minimum(1.0, np.minimum(distance_to(points, neck), distance_to(points, neck * [-1, 1])) / 6.0)
		local = []
		for index, (x, y) in enumerate(points):
			tags = piece["tags"][index]
			flat = bool(tags & SEAMS)
			key = (round(float(x), 4), round(float(y), 4)) if tags & WELDS else None
			if key is not None and key in shared:
				local.append(shared[key])
				continue
			ramp = min(1.0, distance[index] / 4.5)
			gap = 0.0 if flat else 0.75 * ramp * (2 - ramp) + 0.05 + 0.95 * ramp * lift[index]
			local.append(len(positions))
			if key is not None:
				shared[key] = len(positions)
			if piece["hood"] == "front":
				hood_front.append(len(positions))
			# Blender: x across, -y to the front, z up.
			depth, height = -sign * gap, y + y_offset
			if piece["hood"] and height > hinge:
				reach = height - hinge
				depth, height = depth + reach * math.sin(HOOD_LEAN), hinge + reach * math.cos(HOOD_LEAN)
			positions.append((x * CM, depth * CM, height * CM))
			pattern.append((x, y))
			vertex_seam_distance.append(float(distance[index]))
			vertex_side.append(0 if flat else sign)
		for triangle, region in zip(piece["triangles"], piece["region"]):
			a, b, c = (local[i] for i in triangle)
			triangles.append((a, b, c) if sign > 0 else (a, c, b))
			corners = [points[i] for i in triangle]
			corner_pattern.append(corners if sign > 0 else [corners[0], corners[2], corners[1]])
			face_panel.append(0 if sign > 0 else 1)
			face_region.append(int(region))

	mesh = bpy.data.meshes.new(garment_id)
	mesh.from_pydata(positions, [], triangles)
	mesh.update()
	obj = bpy.data.objects.new(garment_id, mesh)
	bpy.context.scene.collection.objects.link(obj)

	mesh.materials.append(material("cloth", (0.62, 0.6, 0.56)))
	mesh.materials.append(material("rib", (0.55, 0.53, 0.5)))
	rib = {REGIONS.index("collar"), REGIONS.index("cuff"), REGIONS.index("hemband")}
	mesh.polygons.foreach_set("material_index", [1 if region in rib else 0 for region in face_region])
	mesh.polygons.foreach_set("use_smooth", [True] * len(triangles))

	uv_cloth = mesh.uv_layers.new(name="cloth")
	uv_panel = mesh.uv_layers.new(name="panel")
	uv_sleeve = mesh.uv_layers.new(name="sleeve")
	sleeve_regions = {REGIONS.index("sleeve"), REGIONS.index("cuff")}
	hood_region = REGIONS.index("hood")
	for face, corners in enumerate(corner_pattern):
		back = face_panel[face] == 1
		for corner, (x, y) in enumerate(corners):
			loop = face * 3 + corner
			seen = -x if back else x
			uv_cloth.data[loop].uv = (0.5 + seen / 200, y / 200)
			# The hood takes no prints, so it sits outside the panel atlas.
			uv_panel.data[loop].uv = (0.0, 0.0) if face_region[face] == hood_region else ((0.75 if back else 0.25) + seen / 400, y / 160)
			if face_region[face] in sleeve_regions:
				along, below = draft.sleeve_coordinates(x, y)
				signed = -below if back else below
				uv_sleeve.data[loop].uv = (0.25 - signed / 400, 1 - along / 100) if x > 0 else (0.75 + signed / 400, 1 - along / 100)
			else:
				uv_sleeve.data[loop].uv = (0.0, 0.0)

	region_attribute = mesh.attributes.new("region", "INT", "FACE")
	region_attribute.data.foreach_set("value", face_region)

	# Shape keys: the hanging start pose and the pattern the solver measures rest lengths on. The rest
	# shape is the flat pattern opened by a few millimetres, so a seam's rest fold has a definite side
	# and the two panels never rest closer than the self-collision distance.
	obj.shape_key_add(name="Basis", from_mix=False)
	rest = obj.shape_key_add(name="Rest", from_mix=False)
	flat = []
	for (x, y), side, distance in zip(pattern, vertex_side, vertex_seam_distance):
		flat += [x * CM, -side * 0.22 * min(distance, 1.5) * CM, (y + y_offset) * CM]
	rest.data.foreach_set("co", flat)
	rest.value = 0.0

	no_self = obj.vertex_groups.new(name="no_self")
	no_self.add([index for index, distance in enumerate(vertex_seam_distance) if distance < 0.45], 1.0, "REPLACE")

	# The garment is held where a hanger carries it: along each shoulder seam as far as the bar
	# reaches, and at the ends of the collar band beside it. Left to friction alone, the seam
	# slides off the end of the bar as soon as anything tugs at a sleeve.
	pin = obj.vertex_groups.new(name="pin")
	shrink = obj.vertex_groups.new(name="shrink")
	held = min(draft.SP[0] - 1.5, SPEC["hanger"]["halfWidth"] - 1.0)
	for index, (x, y) in enumerate(pattern):
		on_shoulder = abs(y - (draft.L - (abs(x) - draft.hx) * draft.slope)) < 0.02 and spec["neckHalf"] - 0.01 <= abs(x) <= held
		if on_shoulder and vertex_seam_distance[index] < 0.01:
			pin.add([index], min(1.0, 0.25 + (held - abs(x)) / 2.5), "REPLACE")
	gathered = {REGIONS.index("cuff"): 1.0, REGIONS.index("hemband"): 0.8}
	weights = {}
	for triangle, region in zip(triangles, face_region):
		if region in gathered:
			for index in triangle:
				weights[index] = max(weights.get(index, 0.0), gathered[region])
	for index, weight in weights.items():
		shrink.add([index], weight, "REPLACE")

	modifier = obj.modifiers.new("Cloth", "CLOTH")
	settings = modifier.settings
	settings.quality = 16
	settings.mass = fabric["mass"]
	settings.tension_stiffness = fabric["tension"]
	settings.compression_stiffness = fabric["tension"]
	settings.shear_stiffness = fabric["shear"]
	settings.bending_stiffness = fabric["bending"]
	settings.tension_damping = 20
	settings.compression_damping = 20
	settings.shear_damping = 20
	settings.bending_damping = 0.7
	settings.air_damping = AIR_DAMPING * fabric["mass"] / FABRICS["jersey"]["mass"]
	settings.bending_model = "ANGULAR"
	settings.rest_shape_key = rest
	if "ease" in fabric:
		# A sheet hanging in its own plane cannot buckle under its own weight, and fleece is stiff
		# enough for a long sleeve to stay stuck out at the angle it is cut. For the first frames
		# the cloth is allowed to compress instead: the sleeves swing down, then the stiffness
		# returns and what was compressed buckles into the folds under the arm. Jersey needs no
		# such help, and creases across the chest if it gets it.
		path = 'modifiers["Cloth"].settings.compression_stiffness'
		settings.compression_stiffness = fabric["tension"] * fabric["ease"]
		obj.keyframe_insert(path, frame=1)
		obj.keyframe_insert(path, frame=70)
		settings.compression_stiffness = fabric["tension"]
		obj.keyframe_insert(path, frame=115)
	settings.vertex_group_mass = "pin"
	settings.pin_stiffness = 1.0
	if weights:
		settings.vertex_group_shrink = "shrink"
		settings.shrink_min = 0.0
		settings.shrink_max = 0.2
	collision = modifier.collision_settings
	collision.use_collision = True
	collision.distance_min = 0.003
	collision.collision_quality = 6
	collision.friction = 9
	collision.use_self_collision = True
	# Layers rest a fabric's thickness apart, but never more than a fraction of an edge: beyond
	# that, neighbouring triangles of one sheet repel each other and the cloth crumples itself.
	collision.self_distance_min = max(0.0022, min(fabric["thickness"] * 1.3, edge * 0.28) * CM)
	collision.self_friction = 5
	collision.vertex_group_self_collisions = "no_self"
	modifier.point_cache.frame_start = 1
	modifier.point_cache.frame_end = options["frames"]
	return obj, draft, {"pattern": pattern, "faces": len(triangles), "y_offset": y_offset, "fabric": fabric, "hood_front": hood_front}


def simulate(obj, frames, tail=10):
	"""Steps the cloth solver and returns the mean vertex positions over the last `tail` frames,
	which removes the solver's remaining millimetre jitter without smoothing real folds away."""
	scene = bpy.context.scene
	scene.frame_start, scene.frame_end = 1, frames
	scene.frame_set(1)
	count = len(obj.data.vertices)
	previous = None
	total = np.zeros((count, 3))
	started = time.time()
	for frame in range(2, frames + 1):
		scene.frame_set(frame)
		report = frame % 10 == 0 or frame > frames - tail
		if not report:
			continue
		evaluated = obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
		coords = np.empty(count * 3)
		evaluated.data.vertices.foreach_get("co", coords)
		coords = coords.reshape(-1, 3)
		if frame > frames - tail:
			total += coords
		if previous is not None and frame % 10 == 0:
			speed = np.linalg.norm(coords - previous[1], axis=1) / (frame - previous[0])
			centre = (coords[:, 0].min() + coords[:, 0].max()) * 50
			print(f"  frame {frame:4d}  move per frame: mean {speed.mean() * 1000:6.3f} mm  max {speed.max() * 1000:6.2f} mm  lowest {coords[:, 2].min() * 100:7.2f} cm  centre x {centre:5.2f} cm  {time.time() - started:5.0f}s", flush=True)
		previous = (frame, coords)
	return total / tail


def add_pocket(mesh, draft, thickness):
	"""Lifts the pocket's faces off the front as a second layer, joined to the body by a skirt, and
	lets it gape a little along the hand openings."""
	bm = bmesh.new()
	bm.from_mesh(mesh)
	region = bm.faces.layers.int["region"]
	layers = list(bm.loops.layers.uv.values())
	panel = bm.loops.layers.uv["panel"]
	source = [face for face in bm.faces if face[region] == REGIONS.index("pocket")]
	copied = bmesh.ops.duplicate(bm, geom=source)["geom"]
	faces = [item for item in copied if isinstance(item, bmesh.types.BMFace)]
	verts = [item for item in copied if isinstance(item, bmesh.types.BMVert)]
	bm.normal_update()
	opening = np.array(draft.pocket_pieces()[1])
	spots = np.array([[(loop[panel].uv.x - 0.25) * 400, loop[panel].uv.y * 160] for loop in (vert.link_loops[0] for vert in verts)])
	away = np.minimum(distance_to(spots, opening), distance_to(spots, opening * [-1, 1]))
	outward = -1.0 if sum(vert.normal.y for vert in verts) > 0 else 1.0
	base = {}
	for vert, distance in zip(verts, away):
		base[vert] = vert.co.copy()
		vert.co += vert.normal * outward * (thickness + 0.9 * max(0.0, 1 - distance / 4.5) ** 2) * CM
	feet = {}
	for face in faces:
		for loop in list(face.loops):
			if not loop.edge.is_boundary:
				continue
			a, b = loop, loop.link_loop_next
			for corner in (a, b):
				if corner.vert not in feet:
					feet[corner.vert] = bm.verts.new(base[corner.vert])
			skirt = bm.faces.new((b.vert, a.vert, feet[a.vert], feet[b.vert]))
			skirt.smooth = True
			skirt.material_index = 2
			skirt[region] = face[region]
			for layer in layers:
				for target, origin in zip(skirt.loops, (b, a, a, b)):
					target[layer].uv = origin[layer].uv
	bm.to_mesh(mesh)
	bm.free()


def add_cords(mesh, draft, info, coords, material_index):
	"""Two drawstrings. Each leaves the hood beside the centre front and hangs down the chest,
	lying on whatever cloth is in front there, and ends in a knot."""
	hood = draft.hood
	radius, around = hood["cordRadius"], 8
	bm = bmesh.new()
	bm.from_mesh(mesh)
	tree = BVHTree.FromBMesh(bm)
	region = bm.faces.layers.int["region"]
	cloth = bm.loops.layers.uv["cloth"]
	others = [layer for layer in bm.loops.layers.uv.values() if layer.name != "cloth"]
	candidates = np.array(info["hood_front"])
	spots = np.array([info["pattern"][index] for index in candidates])
	created = []
	for side in (1, -1):
		eyelet = candidates[np.argmin(np.hypot(spots[:, 0] - side * hood["cordX"], spots[:, 1] - draft.CF[1] - hood["cordUp"]))]
		start = coords[eyelet]
		length = hood["cordLength"] + side * 1.3
		count = int(length / 0.7)
		path, depth = [], start[1]
		for step in range(count + 1):
			along = length * step / count
			x = start[0] + side * 0.7 * math.sin(along / length * math.pi * 0.85) * CM
			z = start[2] - along * CM
			hit = tree.ray_cast(Vector((x, -1.0, z)), Vector((0, 1, 0)))[0]
			depth = hit.y if hit is not None else depth
			path.append([x, depth, z])
		path = np.array(path)
		eased = path[:, 1].copy()
		for _ in range(3):
			eased[1:-1] = (eased[:-2] + 2 * eased[1:-1] + eased[2:]) / 4
		# In front of the cloth all the way, except where it comes out of the hood.
		path[:, 1] = np.minimum(eased, path[:, 1]) - (radius + 0.05) * CM
		path[0, 1] += (radius + 0.4) * CM
		path[1, 1] += (radius + 0.4) * 0.4 * CM
		rings = []
		for step, point in enumerate(path):
			along = length * step / count
			tangent = Vector(path[min(step + 1, count)] - path[max(step - 1, 0)]).normalized()
			across = tangent.cross(Vector((0, 1, 0))).normalized()
			out = tangent.cross(across).normalized()
			size = radius * (1.65 if length - 2.4 < along < length - 0.5 else 1.0) * CM
			rings.append([bm.verts.new(Vector(point) + (across * math.cos(a) + out * math.sin(a)) * size) for a in (math.tau * k / around for k in range(around))])
		for step in range(count):
			for k in range(around):
				face = bm.faces.new((rings[step][k], rings[step][(k + 1) % around], rings[step + 1][(k + 1) % around], rings[step + 1][k]))
				turns = ((k, step), (k + 1, step), (k + 1, step + 1), (k, step + 1))
				for loop, (turn, row) in zip(face.loops, turns):
					loop[cloth].uv = (0.5 + turn / around * math.tau * radius / 200, length * row / count / 200)
				created.append(face)
		created += [bm.faces.new(rings[0]), bm.faces.new(rings[-1])]
	for face in created:
		face.smooth = True
		face.material_index = material_index
		face[region] = REGIONS.index("hood")
		for layer in others:
			for loop in face.loops:
				loop[layer].uv = (0.0, 0.0)
	bmesh.ops.recalc_face_normals(bm, faces=created)
	bm.to_mesh(mesh)
	bm.free()


def finish(obj, garment_id, draft, info, coords):
	"""Freezes the settled cloth into a new mesh, adds edge thickness, the pocket and the
	drawstrings, and bakes ambient occlusion."""
	final = obj.copy()
	final.data = obj.data.copy()
	final.name = f"{garment_id}_final"
	bpy.context.scene.collection.objects.link(final)
	for modifier in list(final.modifiers):
		final.modifiers.remove(modifier)
	final.shape_key_clear()
	mesh = final.data
	mesh.vertices.foreach_set("co", coords.reshape(-1))
	mesh.update()
	obj.hide_render = True
	obj.hide_viewport = True

	for candidate in bpy.context.selected_objects:
		candidate.select_set(False)
	final.select_set(True)
	bpy.context.view_layer.objects.active = final

	smooth = final.modifiers.new("Smooth", "LAPLACIANSMOOTH")
	smooth.iterations = 1
	smooth.lambda_factor = 0.35
	smooth.lambda_border = 0.15
	smooth.use_volume_preserve = True
	bpy.ops.object.modifier_apply(modifier=smooth.name)

	mesh.materials.append(material("rim", (0.5, 0.48, 0.45)))
	solid = final.modifiers.new("Rim", "SOLIDIFY")
	solid.thickness = info["fabric"]["thickness"] * CM
	solid.offset = -1
	solid.use_rim = True
	solid.use_rim_only = True
	solid.material_offset_rim = 2
	bpy.ops.object.modifier_apply(modifier=solid.name)
	for polygon in mesh.polygons:
		polygon.use_smooth = True
		polygon.material_index = min(polygon.material_index, 2)
	if draft.spec.get("pocket"):
		add_pocket(mesh, draft, info["fabric"]["thickness"])
	if draft.hood:
		mesh.materials.append(material("cord", (0.56, 0.54, 0.5)))
		add_cords(mesh, draft, info, coords, 3)

	colour = mesh.color_attributes.new("ao", "FLOAT_COLOR", "POINT")
	mesh.color_attributes.active_color = colour
	mesh.color_attributes.render_color_index = mesh.color_attributes.find("ao")
	scene = bpy.context.scene
	scene.render.engine = "CYCLES"
	scene.cycles.samples = 160
	scene.cycles.device = "GPU" if enable_gpu() else "CPU"
	scene.world.light_settings.distance = 0.09
	scene.render.bake.target = "VERTEX_COLORS"
	bpy.ops.object.bake(type="AO")
	return final


def enable_gpu():
	try:
		preferences = bpy.context.preferences.addons["cycles"].preferences
		preferences.compute_device_type = "OPTIX"
		preferences.get_devices()
		for device in preferences.devices:
			device.use = device.type == "OPTIX"
		return any(device.use for device in preferences.devices)
	except Exception as error:
		print("GPU unavailable:", error)
		return False


def export(objects, path):
	for candidate in bpy.context.scene.objects:
		candidate.select_set(False)
	for target in objects:
		target.hide_viewport = False
		target.select_set(True)
	bpy.context.view_layer.objects.active = objects[0]
	os.makedirs(os.path.dirname(path), exist_ok=True)
	bpy.ops.export_scene.gltf(
		filepath=path,
		export_format="GLB",
		use_selection=True,
		export_apply=True,
		export_yup=True,
		export_normals=True,
		export_texcoords=True,
		export_tangents=False,
		export_materials="EXPORT",
		export_vertex_color="ACTIVE",
		export_all_vertex_colors=False,
		export_active_vertex_color_when_no_material=True,
		export_cameras=False,
		export_lights=False,
		export_animations=False,
		export_skins=False,
		export_morph=False,
	)


def bounds(obj):
	"""Bounding box in export axes (x, y up, z front), metres."""
	coords = np.empty(len(obj.data.vertices) * 3)
	obj.data.vertices.foreach_get("co", coords)
	coords = coords.reshape(-1, 3)
	low, high = coords.min(0), coords.max(0)
	return {"min": [round(float(low[0]), 4), round(float(low[2]), 4), round(float(-high[1]), 4)], "max": [round(float(high[0]), 4), round(float(high[2]), 4), round(float(-low[1]), 4)]}


def preview(final, hanger, hook, name, colour=(0.33, 0.36, 0.3)):
	"""Renders the settled garment from four sides, plus a close view of the neck, for review."""
	scene = bpy.context.scene
	os.makedirs(OUT_PREVIEW, exist_ok=True)
	scene.render.engine = "CYCLES"
	scene.cycles.samples = 128
	scene.cycles.use_denoising = True
	scene.cycles.device = "GPU" if enable_gpu() else "CPU"
	scene.render.resolution_x, scene.render.resolution_y = 760, 1000
	scene.view_settings.view_transform = "AgX"
	world = scene.world
	world.use_nodes = True
	world.node_tree.nodes["Background"].inputs[0].default_value = (0.9, 0.9, 0.89, 1)
	world.node_tree.nodes["Background"].inputs[1].default_value = 0.7

	for slot, tint in zip(range(len(final.data.materials)), (1.0, 0.82, 0.7, 1.25)):
		look = bpy.data.materials.new(f"preview_{name}_{slot}")
		look.use_nodes = True
		shader = look.node_tree.nodes["Principled BSDF"]
		shader.inputs["Base Color"].default_value = (colour[0] * tint, colour[1] * tint, colour[2] * tint, 1)
		shader.inputs["Roughness"].default_value = 0.9
		shader.inputs["Sheen Weight"].default_value = 0.4
		final.data.materials[slot] = look
	hanger.hide_render = False
	hook.hide_render = False
	dark = material("hanger_dark", (0.04, 0.04, 0.04))
	for target in (hanger, hook):
		target.data.materials.clear()
		target.data.materials.append(dark)

	box = bounds(final)
	centre_height = (box["min"][1] + box["max"][1]) / 2
	width = 2 * max(-box["min"][0], box["max"][0])
	height = max(box["max"][1] - box["min"][1] + 0.2, (width + 0.1) / 0.76)
	camera_data = bpy.data.cameras.new("preview")
	camera_data.lens = 85
	camera_data.sensor_fit = "VERTICAL"
	camera_data.sensor_height = 36
	camera = bpy.data.objects.new("preview", camera_data)
	scene.collection.objects.link(camera)
	scene.camera = camera
	fit = 1 / (2 * math.tan(math.atan(18 / camera_data.lens)))
	light_data = bpy.data.lights.new("key", "AREA")
	light_data.energy = 110
	light_data.size = 1.3
	key = bpy.data.objects.new("key", light_data)
	scene.collection.objects.link(key)
	views = [("front", 0, height, centre_height), ("quarter", 38, height, centre_height), ("side", 84, height, centre_height), ("back", 180, height, centre_height)]
	views += [("neck", 14, 0.42, box["max"][1] - 0.16), ("hem", -24, 0.46, box["min"][1] + 0.2)]
	for label, degrees, span, target_height in views:
		angle = math.radians(degrees)
		distance = span * fit
		camera.location = (math.sin(angle) * distance, -math.cos(angle) * distance, target_height)
		camera.rotation_euler = (math.radians(90), 0, angle)
		key_angle = angle + math.radians(-38)
		key.location = (math.sin(key_angle) * 2.0, -math.cos(key_angle) * 2.0, target_height + 1.1)
		direction = Vector((0, 0, target_height)) - Vector(key.location)
		key.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
		scene.render.filepath = os.path.join(OUT_PREVIEW, f"{name}-{label}.png")
		bpy.ops.render.render(write_still=True)
	bpy.data.objects.remove(camera)
	bpy.data.objects.remove(key)


def reset_scene():
	bpy.ops.wm.read_factory_settings(use_empty=True)
	scene = bpy.context.scene
	scene.unit_settings.system = "METRIC"
	scene.render.fps = 30
	if scene.world is None:
		scene.world = bpy.data.worlds.new("World")


def growing(obj, thin):
	"""Gives a collider a shape key, the result of `thin`, to start from and grow out of."""
	obj.shape_key_add(name="Basis", from_mix=False)
	key = obj.shape_key_add(name="Thin", from_mix=False)
	for index, vertex in enumerate(obj.data.vertices):
		key.data[index].co = thin(vertex.co)
	return obj, key


def main():
	options = arguments()
	frames, edge = options["frames"], options["edge"]
	entries = {}
	wanted = options["only"] or list(SPEC["garments"])

	for garment_id in wanted:
		print(f"=== {garment_id}", flush=True)
		reset_scene()
		started = time.time()
		spec = SPEC["garments"][garment_id]
		options = {**options, "frames": frames or spec["frames"], "edge": float(edge or spec["edge"])}
		obj, draft, info = build_garment(garment_id, options)
		print(f"  pattern meshed: {len(obj.data.vertices)} vertices, {info['faces']} triangles", flush=True)

		# The cloth collides with a copy of the hanger that starts thin and low, then grows into
		# place over the first frames, so it opens the shoulders instead of starting inside them.
		# The body form grows the same way from a flat sheet between the two panels, and a hood
		# has the hook to go round.
		half_height = SPEC["hanger"]["halfHeight"] * CM

		def thin_bar(co):
			centre = hanger_top(co.x / CM) * CM - half_height
			return (co.x, co.y * 0.1, centre - 0.03 + (co.z - centre) * 0.3)

		colliders = [growing(build_hanger("hanger_collider"), thin_bar)]
		colliders.append(growing(build_body_form("body_collider", draft, info["y_offset"], BODY_DEPTH), lambda co: (co.x, co.y * 0.03, co.z)))
		if draft.hood:
			colliders.append(growing(build_stem("hook_collider"), lambda co: (co.x * 0.25, co.y * 0.25, co.z)))
		for collider, key in colliders:
			key.value = 1.0
			key.keyframe_insert("value", frame=1)
			key.value = 0.0
			key.keyframe_insert("value", frame=60)
			collider.modifiers.new("Collision", "COLLISION")
			collider.collision.thickness_outer = 0.002
			collider.collision.thickness_inner = 0.012
			collider.collision.cloth_friction = 10
			collider.collision.damping = 0.5
			collider.hide_render = True
		# Neighbours on the rail: a block in front and a block behind keep a sleeve from swinging
		# out of the room one garment has on a full rack. They never close in on a garment, which
		# pushes it off its hanger; the one behind a hood only arrives once the hood has fallen
		# back. Where the spec says `until`, they guide the sleeves down and then step away, so
		# the garment settles hanging free.
		room = draft.spec["room"] or {}
		for label, away in (("front", -1), ("back", 1)) if room else ():
			block = build_wall(f"neighbour_{label}", away * (room[label] + 0.5), away * (room[label] + 60))
			far = away * 45 * CM
			if draft.hood and away > 0:
				block.location.y = far
				block.keyframe_insert("location", frame=30)
				block.location.y = 0
				block.keyframe_insert("location", frame=80)
			if "until" in room:
				block.location.y = 0
				block.keyframe_insert("location", frame=room["until"])
				block.location.y = far
				block.keyframe_insert("location", frame=room["until"] + 40)
			block.modifiers.new("Collision", "COLLISION")
			block.collision.thickness_outer = 0.002
			block.collision.cloth_friction = 1
			block.hide_render = True
		hanger = build_hanger("hanger_bar", inset=0.2)
		hook = build_hook("hanger_hook")

		name = f"{garment_id}{options['tag']}"
		cache = os.path.join(OUT_PREVIEW, f"{name}-settled-{options['edge']}-{options['seed']}.npy")
		if options["reuse"] and os.path.exists(cache) and len(np.load(cache)) == len(obj.data.vertices):
			coords = np.load(cache)
			print("  reused the cached simulation", flush=True)
		else:
			coords = simulate(obj, options["frames"])
			os.makedirs(OUT_PREVIEW, exist_ok=True)
			np.save(cache, coords)
		final = finish(obj, garment_id, draft, info, coords)
		box = bounds(final)
		print(f"  settled in {time.time() - started:.0f}s, bounds {box}", flush=True)
		# Export first: the preview swaps the materials for its own.
		if options["export"]:
			final.name = "garment"
			export([final], os.path.join(OUT_MODELS, f"{garment_id}.glb"))
			final.data.calc_loop_triangles()
			entries[garment_id] = {
				"file": f"models/{garment_id}.glb",
				"bounds": box,
				"triangles": len(final.data.loop_triangles),
				"patternOffset": round(info["y_offset"] * CM, 5),
			}
		if options["preview"]:
			preview(final, hanger, hook, name)

	if options["export"]:
		reset_scene()
		bar = build_hanger("hanger_bar", inset=0.2)
		bar.data.materials.append(material("hanger_bar", (0.07, 0.07, 0.07)))
		hook = build_hook("hanger_hook")
		hook.data.materials.append(material("hanger_hook", (0.8, 0.8, 0.8)))
		export([bar, hook], os.path.join(OUT_MODELS, "hanger.glb"))
		manifest = json.load(open(OUT_MANIFEST, encoding="utf-8")) if os.path.exists(OUT_MANIFEST) else {"units": "metres", "garments": {}}
		manifest["garments"].update(entries)
		manifest["hanger"] = {"file": "models/hanger.glb", "railRadius": SPEC["hanger"]["railRadius"] * CM}
		with open(OUT_MANIFEST, "w", encoding="utf-8", newline="\n") as handle:
			json.dump(manifest, handle, indent=2)
			handle.write("\n")
	print("done", flush=True)


main()
