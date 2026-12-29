/**
 * @file
 * PostCSS plugin of the theme's build: writes left and right as logical sides.
 *
 * `margin-left` becomes `margin-inline-start`, so one rule serves left-to-right
 * and right-to-left pages. What has no logical form (transforms, four-value
 * shorthands, background positions) is left to postcss-rtlcss.
 */

const inline = { left: 'inline-start', right: 'inline-end' };
const corner = { top: 'start', bottom: 'end', left: 'start', right: 'end' };

const properties = [
  [
    /^((?:scroll-)?(?:margin|padding))-(left|right)$/,
    (m) => `${m[1]}-${inline[m[2]]}`,
  ],
  [
    /^border-(left|right)((?:-(?:width|style|color))?)$/,
    (m) => `border-${inline[m[1]]}${m[2]}`,
  ],
  [
    /^border-(top|bottom)-(left|right)-radius$/,
    (m) => `border-${corner[m[1]]}-${corner[m[2]]}-radius`,
  ],
  [/^(left|right)$/, (m) => `inset-${inline[m[1]]}`],
];

const values = {
  'text-align': { left: 'start', right: 'end' },
  float: inline,
  clear: inline,
};

// Bootstrap marks what has to stay physical, like the arrows that Popper
// places, with the rtl:ignore comments of RTLCSS.
const isIgnored = (node) => {
  for (let at = node; at && at.type !== 'root'; at = at.parent) {
    for (let before = at.prev(); before; before = before.prev()) {
      if (before.type === 'comment') {
        if (/rtl:end:ignore/.test(before.text)) {
          break;
        }
        if (
          /rtl:begin:ignore/.test(before.text) ||
          (before === at.prev() && /rtl:ignore/.test(before.text))
        ) {
          return true;
        }
      }
    }
  }
  return false;
};

// The same value on both sides needs no change.
const isMirrored = (decl) => {
  const other = decl.prop.replace(/left|right/, (side) =>
    side === 'left' ? 'right' : 'left',
  );
  return decl.parent.some(
    (node) =>
      node.prop === other &&
      node.value === decl.value &&
      node.important === decl.important,
  );
};

module.exports = () => ({
  postcssPlugin: 'logical-sides',
  Once(root) {
    // Sass drops the quotes that postcss-rtlcss needs to know its own prefix.
    root.walkRules(/\[dir=/, (rule) => {
      rule.selector = rule.selector.replace(/\[dir=(\w+)\]/g, '[dir="$1"]');
    });

    const changes = [];
    root.walkDecls((decl) => {
      const { parent } = decl;
      if (
        parent.type !== 'rule' ||
        /keyframes$/.test(parent.parent.name) ||
        /\[dir[=\]]/.test(parent.selector) ||
        isIgnored(decl)
      ) {
        return;
      }
      const value = values[decl.prop] && values[decl.prop][decl.value];
      if (value) {
        decl.value = value;
        return;
      }
      const found = properties.find(([pattern]) => pattern.test(decl.prop));
      if (found && !isMirrored(decl)) {
        changes.push([decl, found[1](decl.prop.match(found[0]))]);
      }
    });
    changes.forEach(([decl, prop]) => {
      decl.prop = prop;
    });
  },
});

module.exports.postcss = true;
