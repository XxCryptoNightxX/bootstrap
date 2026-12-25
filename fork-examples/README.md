# Focused Sass theme exercise

This separate personal learning branch adds an example without editing Bootstrap's implementation. The upstream [MIT license](../LICENSE) remains in place.

The checked-in `theme.css` makes [index.html](index.html) viewable immediately. To reproduce it, run `npm ci --ignore-scripts` and `npm run build` from `fork-examples/`. Sass 1.78.0 is project-scoped and matches the Sass version declared at this branch's upstream base. No global install or full Bootstrap/docs build is required.

Overrides precede the default variables. Only root/reboot/type/buttons/card are selected; modals and other unselected components are outside this example. Verify the primary button's computed background is `#37514d`, then check the links and keyboard focus at phone and desktop widths. This focused example does not certify the full upstream suite.
