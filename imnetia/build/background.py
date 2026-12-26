"""Swash in Nocturne: the grounds in build/grounds, drawn by Leraniode's swash.js and kept as images.
A shader has no plain SVG form, so each SVG carries its ground as an embedded JPEG."""
import base64
import kit

def swash(name, w, h):
    """The ground called `name`, filling w x h."""
    data = base64.b64encode((kit.ROOT / "build" / "grounds" / f"{name}.jpg").read_bytes()).decode()
    return (f'<rect width="{w}" height="{h}" fill="{kit.PAGE}"/>'
            f'<image width="{w}" height="{h}" preserveAspectRatio="none" href="data:image/jpeg;base64,{data}"/>')
