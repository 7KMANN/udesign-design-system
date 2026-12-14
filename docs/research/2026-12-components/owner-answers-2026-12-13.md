# Owner answers, 2026-12-13

Kaleb's answers given in the question dialog on 2026-12-13, with his words where he wrote his own.
They bind the next waves and pass 2 of the project moves. The repo records (DECISIONS, CHANGELOG,
approval lists, each project's notes) take them in as each change lands.

## Approval of waves 0, 1 and 2

- Kaleb: "Approuve all", then, asked which lists it covers: "Waves 0, 1 and 2".
- Scope: every visible change and every default as built in `wave-0-approval.md`,
  `wave-1-approval.md` and `wave-2-approval.md`, including the 14 questions in section 3 of the wave 2
  list, each as built.
- Release still waits for his separate go (v3.10.0 before v4.0.0).
- Open issues of wave 2: fixed by agents on branch `fix/w2-open-issues`, merged after wave 3.
- Static product page (`showcase/static-product.html`, W2-34): "Build it in wave 4 (Recommended)".
- Real-device checks: Kaleb tests on Android only (Firefox and Chrome). iPhone-only issues stay
  unconfirmed on a real device.

## GlobalVision (questions from `globalvision-migration-plan.md` section 11)

1. Appearance storage: "Browser plus cookie (Recommended)".
2. Compact on ECHELON task rows: "Yes, ECHELON follows it". The plan's pick (a) is overturned:
   ECHELON task rows follow the app-wide density setting like every other list.
3. ECHELON's task scenario after the rebuild: "This is deviation and is accepted because the design
   system cannot cover it all but it needs to be contained. and clearly show if we can find a way to
   implement it to the design system then good but each tool might have their own quirks".
   Rule taken from it: a tool may keep a small, contained, clearly marked deviation for its own
   quirks; whenever a deviation can become a design system part, it moves there.
4. When the move starts: "After SHOP OS wave 4 merges (Recommended)".
5. How it reaches main: "One merge at the end (Recommended)".
6. Show less on list rows: "Show less is not a requirement but an incentive so yes most of the time
   side panel. but no data is lost just as you said". Show less is a strong default, not a hard rule;
   details move to the side panel when it exists, and no data is lost on the way.
7. Time picker: "Design system adds a time field (Recommended)". Built in wave 4 beside DatePicker.
8. GlobalVision's Button (icon sizing) and Card (`CardDescription` markup) fixes: "Yes, before the
   release (Recommended)". Folded into wave 4.
9. Native select: "per project bans need to be revised. The design system has more authority so yes
   for this". Rule taken from it: where a product's own rule conflicts with an approved design system
   rule, the product's rule is revised to match the design system.

## Boutique (questions from the migration pass, branch `feat/ds-v4-reskin`)

1. Appearance setting: "Staff menu in the top bar (Recommended)".
2. Dark theme in the console: "Stay light until the setting exists (Recommended)".
3. Staff sidebar navigation: "Wait for a second page (Recommended)".
4. Show less on the people table: "Yes, with the new data table (Recommended)". Row keeps Nom,
   Statut, À payer and Payé, Actions; the rest moves to the edit panel.
5. Badges for shoppers: "Accept square tags (Recommended)".
6. Show less on the staff Boutique list and entry tables: "Yes, with the new data table
   (Recommended)".
7. Undoing "Payé": "The 8s Annuler toast (Recommended)".
8. The 21 console buttons whose French labels wrap: "Design system adds a wrapping size". Folded into
   wave 4: a button size that allows two lines; Boutique drops its local `py-1.5` for it.
9. Envoyer stays clickable while the cart saves: "Look at it in its own change (Recommended)".

## Parquet workbench

6. Columns hidden at 1280: "Filters above now, trim later (Recommended)".
7. Inbound workspace problems: "Its own change (Recommended)".
8. Days left with no estimate: "\"n/a\" (Recommended)".
