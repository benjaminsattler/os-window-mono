const fs = require('fs');
const path = require('path');
const send = require('send');

module.exports = (roots, prefix) => (req, res, next) => {
  const absoluteRoots = roots
    .map((relativeRoot) => {
      try {
        return fs.realpathSync(path.resolve(process.cwd(), relativeRoot));
      } catch {
        return null;
      }
    })
    .filter(Boolean);

  const pathname = (req.originalUrl || req.url || '').split('?')[0];
  let needle = pathname.startsWith(prefix)
    ? pathname.slice(prefix.length)
    : pathname.replace(prefix, '');

  try {
    needle = decodeURIComponent(needle);
  } catch {
    next();
    return;
  }

  const relativeNeedle = needle.replace(/^\/+/, '');
  let matched;

  for (const root of absoluteRoots) {
    const candidate = path.resolve(root, relativeNeedle);
    if (candidate !== root && !candidate.startsWith(`${root}${path.sep}`)) {
      continue;
    }
    try {
      const realPath = fs.realpathSync(candidate);
      if (fs.statSync(realPath).isFile()) {
        matched = realPath;
        break;
      }
    } catch {
      // File does not exist under this root; try next root.
    }
  }

  if (matched) {
    send(req, encodeURIComponent(path.basename(matched)), {
      root: path.dirname(matched),
      dotfiles: 'allow',
    }).pipe(res);
  } else {
    console.warn(`unresolved dependency: ${needle}`);
    next();
  }
};
