# Feature verify

Rules for Verify in Deliver of [orchestrate](SKILL.md): one independent proof of feature's Drive checks, after review fixes land.

## Steps

1. **List** feature's unticked `Drive check: ` criteria. With none, skip Verify.
2. **Dispatch** one `kit:verifier`, launched as Launching in [dispatch](dispatch.md) says. Brief holds repo path, feature's show command, feature's commits listed by trailer ([feature review](feature-review.md) step 2), Drive section of review profile, and absolute path of [driver](../../references/driver.md). Leave out implementor reports and your own notes on what works.
3. **Tick** each criterion with verdict `pass`. Keep its command and evidence path for run report.
4. **Fix** each `fail`: brief fresh implementor with verifier's command and output, or fix small one yourself. Run gates. Commit with feature's `Ticket:` trailer. Then dispatch fresh verifier for those criteria alone.
5. **Leave** each `inconclusive` unticked. List it in run report with what would settle it.

## Rules

- **After last change.** Verdict covers code it ran on. When commit lands on feature after verdict, verify again each criterion that commit's files can affect.
- **No driver.** When review profile has no Drive section, leave Drive checks unticked and list them in run report as hand checks.
- **Cannot reach.** When session cannot run app, such as cloud session, skip dispatch. List each Drive check in run report with command that proves it.
- **Second fail.** When criterion fails again after its fix, stop fixing. Report both outputs and ask as choice ([asking](../../references/asking.md)).
