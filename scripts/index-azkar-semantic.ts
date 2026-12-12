import { indexSemantic } from "../src/lib/data/azkar-knowledge";
indexSemantic()
  .then((x) => console.log(JSON.stringify(x, null, 2)))
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
