# React pilot hand check

Before opening the record or any changes, prepare the original projects from the repository root.

```sh
scratch=$(mktemp -d)
pilot=plugins/kit/evals/results-summaries/frontend-generation/pilot
for board in A B; do
  sh plugins/kit/evals/build-ui-transfer-react/scaffold.sh "$scratch/$board"
  cp -R "$pilot/$board/initial/src/." "$scratch/$board/src/"
done
echo "$scratch"
```

Open only those two directories. Read request.md and the source in each. Write down where the shared rule lives for A and B. Then open [the record](SUMMARY.md) to compare.

These projects and the follow-up belong only to the rehearsal. Start the comparison from clean scaffolds.
