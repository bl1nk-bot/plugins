// The process side of scan.mjs: a hooks module may not import node, so the file reading lives here.
import { readFileSync } from 'node:fs'

import { scan } from './scan.mjs'

console.log(JSON.stringify(scan(readFileSync(process.argv[2], 'utf8'))))
