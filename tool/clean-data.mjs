// TypeScript leaves the old generated snapshot in dist on incremental builds.
import { rmSync } from 'node:fs';
for (const extension of ['js', 'd.ts'])
  rmSync('dist/station-data.' + extension, {force: true});
