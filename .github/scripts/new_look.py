"""Gives every page the site's shared header and styles, including posts the blog bot adds later.
Safe to run again: a page that already has them is left alone. Text and affiliate links are never changed."""
import pathlib, re

V = "20261231c"
HOME = f'<link rel="stylesheet" href="/assets/home.css?v={V}">'
POST = f'<link rel="stylesheet" href="/assets/post.css?v={V}">'
JS = f'<script src="/assets/js/home.js?v={V}" defer></script>'
NAV = [("/bedding", "Bedding"), ("/bath-towels", "Bath &amp; Towels"), ("/more-for-home", "More for Home"),
       ("/guides", "Guides"), ("/blog/", "Blog"), ("/about", "About")]


def header(rel):
    here = "/blog/" if rel.startswith("blog") else "/" + rel.removesuffix(".html")
    links = "".join(f'<a href="{h}"{" aria-current=page" if h == here else ""}>{t}</a>' for h, t in NAV)
    return ('<a class="skip" href="#main">Skip to content</a><div class="disclosure">Affiliate disclosure: qualifying purchases '
            'through sponsored links may earn BedBathBuy a commission at no added cost.</div>\n<header class="site-header">'
            '<div class="wrap navrow"><a class="brand" href="/">BedBathBuy</a><button class="menu" type="button" '
            'aria-expanded="false" aria-label="Menu">☰</button><nav class="navlinks" aria-label="Primary navigation">'
            + links + "</nav></div></header>\n")


def post(s, rel):
    s = re.sub(r'<header class="bb-header">.*?</header>\s*', "", s, flags=re.S)
    s = re.sub(r"<body([^>]*)>\s*", lambda m: f"<body{m[1]}>" + header(rel), s, count=1)
    s = re.sub(r"<main(?![^>]*\bid=)([^>]*)>", r'<main id="main"\1>', s, count=1)
    s = s.replace('<main id="main">', '<main id="main" class="post-plain">', 1)
    s = s.replace("</head>", HOME + POST + "</head>", 1)
    i = s.rfind("</body>")
    return s[:i] + JS + s[i:]


if __name__ == "__main__":
    n = 0
    for p in [*pathlib.Path("blog").rglob("*.html"), *pathlib.Path("author").rglob("*.html")]:
        s = p.read_text(encoding="utf-8")
        if "/assets/post.css" in s or "<main" not in s or "</head>" not in s or "</body>" not in s:
            continue
        if 'http-equiv="refresh"' in s.lower():
            continue
        p.write_text(post(s, p.as_posix()), encoding="utf-8")
        n += 1
    print("posts given the new look:", n)
