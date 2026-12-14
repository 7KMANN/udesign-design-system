# Wave 0 approval list

Status: Approved by Kaleb 2026-12-13 ("Approuve all", scope "Waves 0, 1 and 2"), as built; release waits for his go.

Status when written: for Kaleb's review, nothing approved. Written 2026-12-12 for ECH-527 after the overnight build of
wave 0 on `feat/v4-waves` (from `919c047`). Nothing is released, tagged, committed or pushed. Every record
is `PROPOSED` in `docs/v2/DECISIONS.md` round 26 (D-67, D-68, Δ-30 to Δ-58) until you approve the pages
in the browser. The plan is [`wave-0-plan.md`](wave-0-plan.md); the changelog is `CHANGELOG.md`
"Unreleased".

## How to check

- Open each address on the dev server (`npm run dev`, port 3000). Each quadrants view shows
  presentation and operations, light and dark, side by side.
- 375px: add `&viewport=mobile` to the address. AGENTS.md asks for both themes and 375px before approval.
- Before and after: one contact sheet per group, built from `919c047` (left) and tonight's working
  tree (right) at 1280px, orange marks on the rows that differ. They sit in the session scratchpad,
  which a reboot can clear:
  `C:/Users/Kaleb/AppData/Local/Temp/claude/s/941062289379/scratchpad/waves/w0/contact/`.
- Token-only changes can also be seen side by side against the v3.9.0 tokens:
  http://localhost:3000/?compare=1&frames=v3.9.0:none,current:none&component=input&quadrants=1
  (and the same with `component=choice-group`). Do not use the compare page for class changes or for
  the pressed buttons: with v3.9.0 tokens there is no pressed token, so a pressed button shows no fill.

## Visible changes, one line each

Approve or reject each line. The id in brackets is the plan item, then its record.

### Buttons

1. The accent button's hover is lighter (`#b38a58`) and its press is a new, darker step (`#a67d4d`
   light, `#c4a275` dark) instead of fading. (W0-27, D-67 (a)) http://localhost:3000/?component=button&quadrants=1 , sheet `contact/01-button.png`
2. The red (destructive) button darkens when pressed (`#9d342a` light, `#8e3830` dark) instead of
   fading. (W0-28, D-67 (a)) same address, sheet `contact/01-button.png`
3. A disabled ghost or link button no longer draws a grey box; its text stays grey. Static
   `ud-btn-ghost` the same. (W0-23, Δ-48) same address, Disabled column
4. A compact link button is 36px tall on a desk, like the other compact buttons (was 44px). (W0-24,
   Δ-49) same address, "Size: compact" block
5. The static icon button is a 44px square, new class `ud-btn-icon`. (W0-26, Δ-51)
   http://localhost:3000/?component=icon-button&quadrants=1 , sheet `contact/02-icon-button.png`
6. Under proposal A, the static `ud-btn` focus ring now sits 1px out like the React one (it was 2px).
   With today's tokens nothing moves. (W0-02, Δ-32)
   http://localhost:3000/?component=button&quadrants=1&proposal=a-quiet-canvas , Focus visible column,
   sheet `contact/03-focus-under-a.png`

### Checkbox, Switch, TaskCheck

7. The empty checkbox has a darker outline you can see on every surface. (W0-16, Δ-42)
   http://localhost:3000/?component=checkbox&quadrants=1 , sheet `contact/04-checks.png`
8. A partly checked box fills like a checked one and shows a dash, not a check. (W0-16, Δ-42) same
   address, "indeterminate" row
9. A checked checkbox keeps the accent fill for now (W0-Q3, taken by the plan's recommendation; the
   ink fill is shown in wave 1). Nothing to look at; say if you disagree.
10. Checked or on, and disabled, now greys out: Checkbox, Switch and TaskCheck. The check, dash or
    thumb position still shows the state. (W0-20, Δ-45) http://localhost:3000/?component=switch&quadrants=1
    and http://localhost:3000/?component=task-check&quadrants=1 , Disabled column, sheet `contact/04-checks.png`

### Tabs and ChoiceGroup

11. A selected tab and a chosen choice show the pressed fill when pressed (before, only the small
    press scale moved). (W0-19, Δ-44) http://localhost:3000/?component=tabs&quadrants=1 and
    http://localhost:3000/?component=choice-group&quadrants=1 , sheet `contact/05-tabs-choice.png`.
    Clear in light. In dark the pressed fill (`#38322a`) is almost the selected fill (`#382f25`),
    measured 3 to 5 levels apart per channel, so the press is still hard to see there.
12. An inactive tab's text turns to full ink when pressed. (W0-14, D-67 (b)) tabs address, Pressed column
13. A disabled tab and a disabled menu item use the grey disabled text instead of fading to half.
    A disabled active tab also takes the disabled fill. (W0-21, Δ-46) tabs address, Disabled column
14. ChoiceGroup outlines are darker in presentation (`#8a8172` light, `#786c5a` dark). (W0-15,
    D-67 (c)) choice-group address

### Fields

15. Every field border is darker: Input, Textarea, NativeSelect, Select and `ud-input`, in
    presentation (light and dark) and operations light (`#8a8172` light, `#786c5a` dark). Every field in
    every product will look like this. (W0-17, D-67 (c)) http://localhost:3000/?component=input&quadrants=1 ,
    sheets `contact/06-input-textarea.png` and `contact/07-selects-field.png`
16. The static invalid field (`ud-input`) now draws the red border React already drew. (W0-12, Δ-39)
    input address, "invalid ud-input" row
17. Static field text is 14px on a desk and 16px on a phone, like Input (it was 16px everywhere).
    (W0-25, Δ-50) input address, then the same with `&viewport=mobile`
18. A field's label greys out when its control is disabled. (W0-21, Δ-46)
    http://localhost:3000/?component=field&quadrants=1 , sheet `contact/07-selects-field.png`
19. A text field shows its focus ring while pressed. Already so; now recorded and tested, no change.
    (W0-13, Δ-40) input address, Pressed column

### Slider

20. Slider track, filled part and thumb ring are darker, so each part reads at 3:1. (W0-18, Δ-43)
    http://localhost:3000/?component=slider&quadrants=1 , sheet `contact/08-slider.png`

### Table

21. The header row no longer lights up on hover; body rows still do. (W0-10, Δ-38)
    http://localhost:3000/?component=table&quadrants=1 , Hover column, sheet `contact/09-table.png`
22. A selected row draws a 2px bar at its start and keeps its fill under the pointer, React and
    `ud-table`. (W0-22, Δ-47) same address
23. Table lines take the UDesign border colour instead of Tailwind's cool grey. (branch work, Δ-41)
    same address

### Secondary text

24. Grey secondary text in presentation light is a little darker (`#706759` to `#685f52`), for
    example in DescriptionList, EmptyState, Table headers and the cards. Operations light keeps
    `#706759` until v4.0.0. (W0-14, D-67 (b)) http://localhost:3000/?component=description-list&quadrants=1 ,
    sheet `contact/11-secondary-text.png`
25. Client PDFs drawn by udprint read the same role, so their secondary text darkens the same way.
    (W0-14, D-67 (b), D-66) Not in the browser: print one PDF and look. If PDFs must stay as they are,
    say so; that changes D-66.

### In context and on a phone

26. All of the above together on a card: http://localhost:3000/?component=card&quadrants=1 , sheet
    `contact/10-pressable-card.png`
27. On a phone, a tap no longer leaves a static button, row, footer link or gallery control in its
    hover look. Nothing changes with a mouse. (W0-32, Δ-52) Open
    http://localhost:3000/?component=button&quadrants=1&viewport=mobile on a phone or in DevTools touch
    mode and tap a `ud-btn` cell. React cells in the showcase still keep their hover there (the showcase
    is on Tailwind 3); the products on Tailwind 4 do not.

## No change on screen (approve as a batch)

28. Hooks, slots and props with no visible effect: `data-slot` on every part (W0-01, Δ-30), the 25
    token hooks with today's values (W0-Q4, W0-06, Δ-31), every focus ring, hairline and one-line
    badge reading its hook (W0-02 to W0-05, Δ-32 to Δ-35), a `container` prop on the overlays (W0-07,
    Δ-36), Avatar takes a ref (W0-08, Δ-37). Check:
    http://localhost:3000/?compare=1&frames=v3.9.0:none,current:none&component=input&quadrants=1 . The
    workbench's own labels differ in size between the frames (they read the new hooks); the parts do not.
29. Badge, StatusBadge and Alert are pixel-identical before and after (`contact/12-badge-alert.png`
    lists them). One-line badges measure 24px: http://localhost:3000/?component=badge&quadrants=1&measure=1 .
    The badge redesign (no dot) is a separate request and is not in wave 0.
30. The registry draws the same under Tailwind 4 as under Tailwind 3; in the products this gives the
    slider thumb its focus ring back and shows field focus in high-contrast mode (W0-30's audit, Δ-53).
    Nothing changes in the showcase. Before and after, Tailwind 4:
    `C:/Users/Kaleb/AppData/Local/Temp/claude/s/941062289379/scratchpad/waves/w0/records/w0-30-slider-thumb-tw4-normal-before.png`
    and `...-after.png` in the same folder.
31. Browser tests for the task, print and operations pages (W0-33, Δ-54), README and DESIGN.md naming
    every item (W0-34, Δ-55), the Base UI spike (W0-35, Δ-56, `base-ui-spike.md`), the test server
    change (Δ-57). For example http://localhost:3000/?embed=1&page=task&design=presentation&theme=light&viewport=mobile&tokens=current .

## Questions taken by the plan's recommendation, not asked

32. W0-Q2: all the state fixes above (lines 3, 4, 5, 7, 8, 10, 11, 13, 17, 18, 20, 22) as one batch.
33. W0-Q3: a checked checkbox keeps the accent in wave 0 (line 9).
34. W0-Q4: the 25 hooks recorded as derived entries after the compare (line 28).
35. W0-Q5: a labelled specimen grid in the preview tool may show the accent many times. (D-68)
36. W0-Q6: keep the React 18 and Tailwind 3 promise through v3.x, drop it in v4.0.0. (Δ-58)

## Held for a decision, not built

- W0-09: StatusBadge using Spinner (its ring would get thicker).
- W0-11: the Button setting its own text size (operations buttons would change size).
- W0-04 for a wrapped badge (about 1px more per line).
- A focus ring on the React Table's scroll region (the static one has it).
- W0-21's static label rule (no static page puts a label beside a `ud-input`).
- The `proposals/wave-0-fixes/` overlay: the fixes went into the code, so before and after is the
  contact sheets and the compare page.

## Known gaps you should know about

- `#786c5a` (line 15) reads 2.89:1 on presentation dark's muted surface, under 3:1. `#7c705e` would
  reach 3.06:1; that is a new value for you to pick.
- Operations light stays under target until v4.0.0: muted text on hover and pressed fills (4.15:1 and
  3.52:1) and the slider's filled part on its track (2.61:1). The tests list each one.
- Proposal A sets its own field border in operations light, so under A that quadrant keeps the old,
  lighter border until A's tokens change.
