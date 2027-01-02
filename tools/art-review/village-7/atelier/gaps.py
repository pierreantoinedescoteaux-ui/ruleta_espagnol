"""A local sourcing brief for a missing or unsuitable asset. No network calls."""
import argparse
from start import DATA, normalize, route

SITUATIONS={
    'missing':('No exact model or recipe',
        'Search a whole kit by concrete object, then search its parts. Compare one existing builder and two official sources before modeling.'),
    'meaning':('A match suggests the wrong thing',
        'Name a competing interpretation. Keep the distinct cue and test beside its neighbor. Use two place settings for an invitation and one for an order.'),
    'rights':('Terms absent, incompatible or source uncertain',
        'Exclude it. Record the rejection and check the creator site for another exact asset with explicit reuse rights. Fall back to a local part.'),
    'style':('Wrong proportions, realism or material language',
        'Try the Village camera, palette, broad bevels and one local detail. If its silhouette still conflicts, keep only a useful part or reject it.'),
    'geometry':('Unsafe import, broken geometry or heavy dependencies',
        'Select a static mesh with verified local textures. Test units, normals, UVs, orientation, pivot and contact. Reject executable loaders and unsupported formats.'),
    'small':('Detail or contrast fails at phone size',
        'Simplify the outline and enlarge one diagnostic cue. Test at 56 px on light and dark. Reserve a busy scene for a larger crop.'),
    'place':('A place looks generic, geographically wrong or like a map pin',
        'Find its full scenery, trail and geographic references. Choose one terrain cue and one architectural cue. Build a landscape around them and hide the city name for comparison.'),
    'motion':('Anchor, pose, crop or interaction is incompatible',
        'Test the still and maximum excursion against the host. Keep the existing adapter and fallback. Escalate only the smallest contract change to F.'),
    'budget':('Cleanup or download is too costly',
        'Compare measured cleanup and review time on two subjects. Try a smaller input or share one foreground across scenes. Stop if the local builder needs less effort.'),
    'offline':('Source blocked or network unavailable',
        'Use the existing output or local procedural pieces. Record the exact unavailable source. Do not build a runtime downloader.'),
}
SOURCES=['site:quaternius.com/packs','site:kenney-assets.itch.io','site:kaylousberg.itch.io']
PROPS={
    'airport':('airport check in luggage passenger plane','desk, luggage and recognizable airplane tail'),
    'pharmacy':('pharmacy counter amber medicine bottle','market counter, shelf, amber bottle and paper bag'),
    'doctor':('stethoscope exam chair','chair with a curved tube and listening disc'),
    'train':('passenger locomotive train platform','carriage windows, wheel set, platform edge'),
    'violin':('violin musical instruments','resonant wooden body, neck, strings and bow'),
}


def brief(subject,reason='missing'):
    name=normalize(subject)
    search,parts=next((v for k,v in PROPS.items() if normalize(k) in name),
                      (name.strip(),'choose the identifying silhouette and two supporting parts'))
    report=[SITUATIONS[reason][0],SITUATIONS[reason][1],'Candidate construction — '+parts]
    for hit in route(subject):
        if hit.get('lead'):
            report.append('Unverified lead for this brief — '+DATA['leads'][hit['lead']])
    report.append('Search suggestions only. Check creator, exact model, license, revision and textures.')
    for site in SOURCES:
        report.append(f'{site} {search} low poly OBJ CC0')
    report.extend(['Keep the same studio and framing. Show stock, adaptation and the nearest Village reference.',
                   'Reject unresolved rights, clipping or missing anchors. Keep the approved fallback until human review.',
                   'Save accepted or rejected source, rights link, proof, cost and one new route test. See SOURCES.md and GUIDE.md.'])
    return '\n'.join(report)


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('subject')
    parser.add_argument('--reason',choices=SITUATIONS,default='missing')
    args=parser.parse_args()
    print(brief(args.subject,args.reason))
