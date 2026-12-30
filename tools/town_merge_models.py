"""Keep existing mesh attributes when adding regenerated district models."""
import base64, copy, json, struct

DISTRICTS = {'shop', 'port', 'bank', 'factory', 'bay'}

def read_glb(data):
    length = struct.unpack_from('<I', data, 12)[0]
    return json.loads(data[20:20+length]), data[28+length:]

def merge(previous, generated):
    old_doc, old_bin = read_glb(previous)
    new_doc, new_bin = read_glb(generated)
    result = {'asset': {'version': '2.0'}, 'scene': 0, 'scenes': [{'nodes': []}],
              'nodes': [], 'meshes': [], 'accessors': [], 'bufferViews': [], 'buffers': []}
    data = bytearray()
    widths = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}
    sizes = {5123: 2, 5125: 4, 5126: 4}
    def accessor(doc, binary, index):
        a = copy.deepcopy(doc['accessors'][index])
        view = doc['bufferViews'][a['bufferView']]
        assert not view.get('byteStride') and 'sparse' not in a
        start = view.get('byteOffset', 0) + a.get('byteOffset', 0)
        length = a['count'] * widths[a['type']] * sizes[a['componentType']]
        while len(data) % 4: data.append(0)
        offset = len(data)
        data.extend(binary[start:start+length])
        result['bufferViews'].append({'buffer': 0, 'byteOffset': offset, 'byteLength': length})
        a['bufferView'] = len(result['bufferViews'])-1
        a.pop('byteOffset', None)
        result['accessors'].append(a)
        return len(result['accessors'])-1
    for doc, binary, select in ((old_doc, old_bin, False), (new_doc, new_bin, True)):
        for mesh in doc['meshes']:
            if (mesh['name'] in DISTRICTS) != select: continue
            primitive = mesh['primitives'][0]
            p = {'attributes': {k: accessor(doc, binary, v) for k, v in primitive['attributes'].items()},
                 'indices': accessor(doc, binary, primitive['indices'])}
            result['meshes'].append({'name': mesh['name'], 'primitives': [p]})
            result['nodes'].append({'mesh': len(result['meshes'])-1, 'name': mesh['name']})
            result['scenes'][0]['nodes'].append(len(result['nodes'])-1)
    while len(data) % 4: data.append(0)
    result['buffers'].append({'byteLength': len(data)})
    js = json.dumps(result, separators=(',', ':')).encode('utf8')
    js += b' ' * (-len(js) % 4)
    size = 12+8+len(js)+8+len(data)
    return (struct.pack('<4sII', b'glTF', 2, size) + struct.pack('<I4s', len(js), b'JSON') + js +
            struct.pack('<I4s', len(data), b'BIN\0') + data)
