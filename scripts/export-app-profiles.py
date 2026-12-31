#!/usr/bin/env python3
"""Export the approved local app profiles from committed, Aperture-compatible files."""
from __future__ import annotations

import argparse
import base64
import json
import hashlib
from dataclasses import dataclass
import os
from pathlib import Path
import re
import stat
import struct
import subprocess
import tempfile


@dataclass(frozen=True)
class Source:
    checkout: str
    origin: str
    ref: str
    baseline: str
    route_config: str
    mark: str | None
    name: str | None = None
    description_file: str | None = None
    description_anchor: str | None = None
    svg_sha256: str | None = None


ENCAST_MARK_SHA256 = '1893b00b5f4c2f0dd0772f3e38cfa8e8553ff2bea4cd019952a756acb2ab0ef8'
KYZMET_MARK_SHA256 = '8e522b6dba3dcfe2332808ab986367d264a324a811c26773ceec53e8abd75302'


# Exact route and config ownership is checked again against the current Pierloom inventory.
SOURCES = {
    '/wizardmaker/': Source('wizardmaker', 'https://github.com/leorami/wizardmaker-ai.git', 'refs/heads/engineer/plan234-account-trust-and-comparison-reflow-20261214', 'a78c768c1bc04b54712210e6d69ae77d7975056a', 'apps/wizardmaker.conf', 'apps/web/assets/brand/favicon-48.png'),
    '/trajectory/': Source('trajectory', 'https://github.com/leorami/human-trajectory-ops.git', 'refs/heads/cto/room-roster-boundaries-20261229', 'e429adb762d1102b8085423989453ae789d342f3', 'apps/trajectory.conf', 'reference/ts-web/public/brand/icon-192.png'),
    '/airluum/': Source('airluum', 'https://github.com/airluum-inc/airluum.git', 'refs/heads/eng/landing-why-owner-svg-connectors-20261102', 'fe9cb65e9fd7388bf56c38b7dbae5dbcbafc771f', 'apps/airluum.conf', 'public/images/icons/icon-192x192.png', 'airluum', 'README.md', 'Transform conversations about your family'),
    '/constitution/': Source('constitution-timeline', 'https://github.com/leorami/constitution-timeline.git', 'refs/heads/main', '081bf21a529871bf99f4736723b081e8028b9ac5', 'apps/constitution-timeline.conf', None, 'Constitution Timeline', 'README.md', 'An interactive, educational timeline'),
    '/encast/': Source('encast', 'https://github.com/encast/encast.git', 'refs/heads/impl/plan-260-friday-source-rich-vision-guest-beta', '1395d2049e65c8a3429f5d04132f7f7994907144', 'apps/encast.conf', 'apps/web/public/brand/encast-mark.svg', 'Encast', 'docs/PRODUCT.md', 'Encast turns what people care about', ENCAST_MARK_SHA256),
    '/iwish/': Source('iwish', 'https://github.com/kyzmet/iwish.git', 'refs/heads/impl/plan-039-r11-reactive-waiting-recovery', '1296254cb29980026f740521815d0d54f25d5014', 'apps/iwish.conf', 'apps/web/public/icons/icon-192.png', 'I Wish', 'README.md', 'A private prototype for turning'),
    '/lyra/': Source('lyra', 'https://github.com/kyzmet/lyra.git', 'refs/heads/main', 'b5b9ca22be8e38a4c35f67f6155ab47ce2d9da8b', 'apps/lyra.conf', 'public/icon.png', 'lyra', 'README.md', 'Your private thinking assistant.'),
    '/mxtk/': Source('mxtk-site', 'https://github.com/leorami/mxtk-site.git', 'refs/heads/main', '6ebe1db5b0fb48776cd297a0c6b768c731025e15', 'overrides/mxtk.conf', 'public/mxtk-logo-512.png', 'MXTK', 'README.md', 'A comprehensive platform for digitizing'),
    '/tigerslam/': Source('tiger-slam', 'https://github.com/AuriaTech/tiger-slam.git', 'refs/heads/impl/plan112-owner-case-room-inspection', '58d2f6b6502974c44b6cd8441adca9605c693612', 'apps/tigerslam.conf', 'public/icons/icon-192.png', 'Tiger Slam', 'README.md', 'Private evidence review, acquisition'),
    '/wayfind/': Source('kyzmet-wayfind', 'https://github.com/kyzmet/kyzmet-wayfind.git', 'refs/heads/main', 'e2ab93aa43dd05ee4343218bf8f407f7f35be00a', 'apps/wayfind.conf', 'apps/web/public/icons/kyzmet-mark-192.png', 'Wayfind', 'README.md', 'Private, candidate-first career alignment'),
    '/calliope/': Source('calliope', 'https://github.com/leorami/logan-ai.git', 'refs/heads/engineer/logan-cumulative-photos-today-20261225', '20120fcb0534561358ee907d998ead7419a0e07d', 'apps/calliope.conf', 'site/preview/brand/logan-mark.png'),
    '/kyzmet-os/': Source('kyzmet-workspace/kyzmet-os', 'https://github.com/kyzmet/kyzmet-os', 'refs/heads/impl/plan-087-r4-human-visible-streaming-proof', 'bf54b327cdb041e4cb8a92e551cf7d7da8a69320', 'apps/kyzmet-os.conf', 'server/web/app/public/kyzmet-mark.svg', 'kyzmet OS', 'README.md', 'The Kyzmet monorepo', KYZMET_MARK_SHA256),
}

MAX_CATALOG_SIZE = 192000
GIT_TIMEOUT = 20
# Browser-rendered, centered derivatives of exact committed SVGs. Keeping the
# derivatives avoids lossy SVG conversion or running a browser in the publisher.
BROWSER_MARKS = {
    ENCAST_MARK_SHA256:
        ('encast.png', '839d13c0db3dae73f49bbde03c76aac02dbe9e3c28661c2de6a021ae626782c9'),
    KYZMET_MARK_SHA256:
        ('kyzmet.png', '1d07030690a66bdd46e9b9cacd22bf95786e8fe63002da0a679fdf0ac71d8c2c'),
}
SOURCE_SWATCHES = {
    'airluum': ('src/lib/theme/treeViewerDarkMode.ts', '#7C3AED', '#C4B5FD'),
    'encast': ('packages/ui-core/src/styles/tokens.css', '#41873F', '#7ECFDB'),
    'kyzmet-wayfind': ('apps/web/src/app/globals.css', '#0031AB', '#6B95FF'),
}


def read_profile(root, entry):
    repo = root / entry.checkout
    if repo.resolve(strict=True) != repo:
        raise ValueError('Checkout must be the exact approved directory')

    def git(*args):
        env = os.environ.copy()
        env['GIT_OPTIONAL_LOCKS'] = '0'
        env['GIT_TERMINAL_PROMPT'] = '0'
        return subprocess.check_output(['/usr/bin/git', '-C', str(repo), *args],
                                       stderr=subprocess.DEVNULL, timeout=GIT_TIMEOUT, env=env)

    if Path(os.fsdecode(git('rev-parse', '--show-toplevel').strip())) != repo:
        raise ValueError('Unexpected checkout root')
    if git('remote', 'get-url', 'origin').strip().decode() != entry.origin:
        raise ValueError('Unexpected origin')
    revision = git('rev-parse', '--verify', entry.ref + '^{commit}').strip().decode()
    git('merge-base', '--is-ancestor', entry.baseline, revision)

    def blob(path, bound, tree=revision):
        mode, kind, _ = git('ls-tree', tree, '--', path).split(b'\t', 1)[0].split()
        if mode not in (b'100644', b'100755') or kind != b'blob':
            raise ValueError('A tracked regular file is required')
        target = tree + ':' + path
        if not 0 < int(git('cat-file', '-s', target)) <= bound:
            raise ValueError('Profile file exceeds its allowed size')
        return git('cat-file', 'blob', target)

    try:
        descriptor = json.loads(blob('ORIGIN_PROJECT_EXPERIENCE.json', 8192))
    except (subprocess.SubprocessError, ValueError):
        descriptor = None
        if entry.description_file:
            # Local descriptor review branches can ship presentation without switching the app's active checkout.
            try:
                theme_revision = git('rev-parse', '--verify', 'refs/heads/design/origin-consumer-palettes^{commit}').strip().decode()
                git('merge-base', '--is-ancestor', entry.baseline, theme_revision)
                descriptor = json.loads(blob('ORIGIN_PROJECT_EXPERIENCE.json', 8192, theme_revision))
            except (subprocess.SubprocessError, ValueError):
                pass
    if not isinstance(descriptor, dict) or descriptor.get('schema') != 'origin.project-experience.v1':
        descriptor = None
    if entry.description_file and not descriptor:
        document = blob(entry.description_file, 404800).decode('utf-8')
        authored = next((line.replace('**', '').strip() for line in document.splitlines()
                         if line.replace('**', '').strip().startswith(entry.description_anchor)), None)
        name = entry.name
        if not authored:
            raise ValueError('Authored summary unavailable')
        summary = authored if entry.checkout == 'lyra' else re.split(r'(?<=[a-z0-9])\. (?=[A-Z])', authored, maxsplit=1)[0]
        summary = summary.rstrip('.') + '.'
    else:
        if not descriptor:
            raise ValueError('Unsupported descriptor')
        name, summary = descriptor['displayName'], descriptor['summary']
    for value, maximum in ((name, 80), (summary, 320)):
        if not isinstance(value, str) or not value.strip() or len(value) > maximum or re.search(r'[\x00-\x1f<>]', value):
            raise ValueError('Invalid display text')
    profile = {'source': entry.route_config, 'name': name, 'summary': summary}
    accent = descriptor_accents(descriptor) if descriptor else None
    if not descriptor and entry.checkout in SOURCE_SWATCHES:
        path, light, dark = SOURCE_SWATCHES[entry.checkout]
        try:
            tokens = blob(path, 262144).decode('utf-8').lower()
            if all(re.search(re.escape(color.lower()) + r'(?![0-9a-f])', tokens) for color in (light, dark)):
                accent = {'light': light, 'dark': dark}
        except (subprocess.SubprocessError, ValueError):
            pass
    if accent:
        profile['accent'] = accent
    if entry.mark:
        try:
            if entry.checkout == 'calliope':
                artwork = blob('docs/design/logan-mark.png', 1048576, '992e4fdadc114c9c3877f8718bcfac58b40968bd')
                if hashlib.sha256(artwork).hexdigest() != '7a028f1284430e04cb7156af8b91f5a0fcc2d809d7a79e6ec34ffd640d9e95fe':
                    raise ValueError('Unexpected Logan artwork')
                png = normalized_mark(artwork, None)
            else:
                png = normalized_mark(blob(entry.mark, 1048576), entry.svg_sha256)
            profile['mark'] = 'data:image/png;base64,' + base64.b64encode(png).decode('ascii')
            if entry.svg_sha256:
                profile['markTile'] = 'light'
        except (OSError, subprocess.SubprocessError, ValueError, struct.error):
            pass  # Missing artwork must not discard the project's authored description.
    return profile


def png_dimensions(data):
    if data[:16] != b'\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR':
        raise ValueError('PNG header required')
    return struct.unpack('>II', data[16:24])


def descriptor_accents(descriptor):
    experience = descriptor.get('experience')
    if not isinstance(experience, dict) or experience.get('applicability') != 'user-facing':
        return None
    themes = experience.get('themes')
    if not isinstance(themes, dict) or set(themes) != {'light', 'dark'}:
        return None
    result = {}
    for mode in ('light', 'dark'):
        theme = themes[mode]
        if not isinstance(theme, dict) or set(theme) != {'accent'}:
            return None
        color = theme['accent']
        if not isinstance(color, str) or not re.fullmatch(r'#[0-9a-fA-F]{6}', color):
            return None
        result[mode] = color
    return result


def normalized_mark(data, svg_sha256):
    if svg_sha256:
        derivative = BROWSER_MARKS.get(svg_sha256)
        if not derivative or hashlib.sha256(data).hexdigest() != svg_sha256:
            raise ValueError('No reviewed derivative for this source mark')
        name, digest = derivative
        png = (Path(__file__).parent / 'app-profile-art' / name).read_bytes()
        if hashlib.sha256(png).hexdigest() != digest or png_dimensions(png) != (96, 96):
            raise ValueError('Badge raster differs from its reviewed bytes')
        return png
    width, height = png_dimensions(data)
    if not 0 < width <= 1024 or not 0 < height <= 1024:
        raise ValueError('Invalid mark dimensions')
    with tempfile.TemporaryDirectory() as directory:
        source = Path(directory) / 'mark.png'
        output = Path(directory) / 'normalized.png'
        source.write_bytes(data)
        # Trim transparent margins, then center the original artwork in a common safe area.
        command = ['/opt/homebrew/bin/magick', '-background', 'none', str(source),
                   '-alpha', 'on', '-bordercolor', 'none', '-border', '1', '-trim', '+repage',
                   '-resize', '72x72', '-gravity', 'center', '-extent', '96x96',
                   '-strip', '-define', 'png:exclude-chunks=date,tIME', str(output)]
        subprocess.run(command, check=True, timeout=5, capture_output=True)
        png = output.read_bytes()
        if len(png) > 32000 or not all(0 < dim <= 96 for dim in png_dimensions(png)):
            raise ValueError('Normalized artwork exceeds its bounds')
        return png


def valid_retained_profile(profile, source):
    if not isinstance(profile, dict) or profile.get('source') != source:
        return False
    name, summary = profile.get('name'), profile.get('summary')
    if not isinstance(name, str) or not name.strip() or len(name) > 80:
        return False
    if not isinstance(summary, str) or not summary.strip() or len(summary) > 320:
        return False
    mark = profile.get('mark')
    if mark is not None and (not isinstance(mark, str) or len(mark) > 87500 or
                             not mark.startswith('data:image/png;base64,')):
        return False
    accent = profile.get('accent')
    if accent is not None:
        if not isinstance(accent, dict):
            return False
        if not all(isinstance(accent.get(mode), str) and re.fullmatch(r'#[0-9a-fA-F]{6}', accent[mode])
                   for mode in ('light', 'dark')):
            return False
    return True


def load_previous_profiles(path):
    if not path.exists():
        return {}
    previous = path.lstat()
    if not stat.S_ISREG(previous.st_mode) or previous.st_size > MAX_CATALOG_SIZE:
        return {}
    try:
        catalog = json.loads(path.read_text())
    except (OSError, ValueError):
        return {}
    profiles = catalog.get('profiles') if isinstance(catalog, dict) else None
    if catalog.get('schema') != 1 or not isinstance(profiles, dict) or isinstance(profiles, list):
        return {}
    return profiles


def retain_previous_brand(profile, previous, source):
    if not valid_retained_profile(previous, source):
        return profile
    if not profile.get('mark') and previous.get('mark'):
        profile['mark'] = previous['mark']
        if previous.get('markTile') == 'light':
            profile['markTile'] = 'light'
    if not profile.get('accent') and previous.get('accent'):
        profile['accent'] = previous['accent']
    return profile


def serialize_catalog(profiles):
    # Keep every authored description if large marks would exceed the client read limit.
    payload = json.dumps({'schema': 1, 'profiles': profiles}, separators=(',', ':')).encode()
    for profile in sorted(profiles.values(), key=lambda item: len(item.get('mark', '')), reverse=True):
        if len(payload) <= MAX_CATALOG_SIZE:
            return payload
        profile.pop('mark', None)
        payload = json.dumps({'schema': 1, 'profiles': profiles}, separators=(',', ':')).encode()
    if len(payload) > MAX_CATALOG_SIZE:
        raise ValueError('Profile descriptions exceed the catalog read limit')
    return payload


def export_catalog(development_root, output):
    root = development_root.resolve(strict=True)
    args = argparse.Namespace(output=output)
    previous_profiles = load_previous_profiles(args.output)
    profiles = {}
    for route, entry in SOURCES.items():
        previous = previous_profiles.get(route)
        try:
            profiles[route] = retain_previous_brand(read_profile(root, entry), previous, entry.route_config)
        except (OSError, subprocess.SubprocessError, ValueError, KeyError, TypeError):
            if valid_retained_profile(previous, entry.route_config):
                profiles[route] = previous
                print(f'{route}: retained previous brand')
            else:
                print(f'{route}: approved profile unavailable')
    if not profiles and previous_profiles:
        print('refusing to replace the current catalog with an empty export')
        return
    payload = serialize_catalog(profiles)
    if args.output.exists():
        previous = args.output.lstat()
        if not stat.S_ISREG(previous.st_mode):
            raise ValueError('Catalog output must be a regular file')
        if previous.st_size == len(payload) and args.output.read_bytes() == payload:
            print(f'{len(profiles)} approved app profiles unchanged')
            return
    with tempfile.NamedTemporaryFile(dir=args.output.parent, delete=False) as staging:
        temporary = Path(staging.name)
        try:
            staging.write(payload)
            staging.flush()
            os.fchmod(staging.fileno(), 0o644)
            staging.close()
            os.replace(temporary, args.output)
        finally:
            temporary.unlink(missing_ok=True)
    print(f'{len(profiles)} approved app profiles exported')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('development_root', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    export_catalog(args.development_root, args.output)


if __name__ == '__main__':
    main()
