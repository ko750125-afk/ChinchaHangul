"""Reframe reviewed dialogue shots in the video renderer, preserving their timing."""
# Episode -> line -> (source cut, left, top, width) in a 300 x 168.75 reference frame.
# Keep the unmodified source art so choices can be reviewed or reversed.
SHOTS = {
    "hana-ep04": {13: (6, 61, 0, 174)},
    "hana-ep07": {
        6: (8, 45, 0, 191), 11: (9, 19, 28, 157), 13: (12, 24, 18, 193),
    },
    "hana-ep10": {11: (10, 35, 0, 196)},
    "hana-ep12": {
        5: (4, 55, 0, 191), 7: (7, 79, 82, 151),
        9: (9, 14, 20, 128), 10: (2, 112, 23, 186),
        11: (3, 146, 23, 154), 13: (13, 94, 62, 115),
    },
    "ep03": {12: (11, 0, 9, 199)},
    "ep04": {
        1: (1, 17, 0, 223), 2: (2, 91, 0, 207),
        3: (3, 67, 0, 223), 4: (4, 108, 0, 190),
        5: (5, 5, 0, 189), 6: (6, 27, 0, 222),
        7: (2, 123, 10, 174), 8: (3, 94, 0, 187),
    },
    "ep08": {
        1: (1, 61, 0, 194), 2: (2, 27, 0, 244),
        3: (3, 48, 7, 123), 4: (4, 148, 18, 134),
        5: (5, 48, 0, 209), 6: (6, 35, 0, 208),
    },
}


def reviewed_shot(cuts, index):
    path = cuts[index][0]
    shot = SHOTS.get(path.parent.name, {}).get(index + 1)
    if not shot:
        return path, ""
    source, x, y, width = shot
    crop = (f"crop=iw*{width}/300:ih*{width}/300:"
            f"iw*{x}/300:ih*{y}/168.75,")
    return cuts[source - 1][0], crop
