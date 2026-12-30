"""Tải vật liệu và khối CC0 của Poly Haven về NGUON.
tai_nguon.py van [tên...]   ảnh vân 1k: màu, pháp tuyến, nhám, khuất -> NGUON/van/<tên>-{mau,phap,nham,cao}.jpg
tai_nguon.py khoi [tên...]  khối glTF 1k -> NGUON/khoi/<tên>/"""
import os, sys, json, urllib.request, concurrent.futures as cf
NG = os.environ.get('NGUON', 'nguon/')
VAN = 'mossy_brick_floor square_brick_paving clay_plaster worn_mossy_plasterwall thatch_roof_angled reed_roof_03 dark_wood rough_wood weathered_planks mossy_stone_wall forest_ground_04 brown_mud_leaves_01 grass_path_2 bark_willow mossy_brick'.split()
KHOI = 'tree_stump_01 tree_stump_02 stone_fire_pit wooden_bucket_01 wicker_basket_01 wicker_basket_02 Lantern_01 rock_moss_set_01 rock_moss_set_02 fern_02 grass_medium_01 dry_branches_medium_01'.split()
def lay(u):
    for i in range(3):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'tai-nguon'}), timeout=60).read()
        except Exception as e:
            if i == 2: raise
def van(t, chi=None):
    os.makedirs(NG + 'van', exist_ok=True); d = json.loads(lay(f'https://api.polyhaven.com/files/{t}')); ra = []
    for k, n in (('Diffuse', 'mau'), ('nor_gl', 'phap'), ('Rough', 'nham'), ('Displacement', 'cao')):
        f = f'{NG}van/{t}-{n}.jpg'
        if (not chi or n in chi) and k in d and not os.path.exists(f): open(f, 'wb').write(lay(d[k]['1k']['jpg']['url']))
        ra.append(n if os.path.exists(f) else '-')
    return t, ra
def khoi(t, co='1k'):
    g = json.loads(lay(f'https://api.polyhaven.com/files/{t}')); q = g['gltf'][co]['gltf']; r = f'{NG}khoi/{t}/'; os.makedirs(r, exist_ok=True); L = [(f'{t}.gltf', q['url'])] + [(p, v['url']) for p, v in q['include'].items()]
    for p, u in L:
        if not os.path.exists(r + p): os.makedirs(os.path.dirname(r + p) or '.', exist_ok=True); open(r + p, 'wb').write(lay(u))
    return t, len(L)
if __name__ == '__main__':
    k, ten = sys.argv[1], sys.argv[2:]; chi = ten.pop(0)[1:].split(',') if ten and ten[0].startswith('@') else None
    with cf.ThreadPoolExecutor(8) as e:
        for r in e.map((lambda t: van(t, chi)) if k == 'van' else khoi, ten or (VAN if k == 'van' else KHOI)): print(*r)
