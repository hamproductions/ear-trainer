#!/bin/sh
bunx tsc --noEmit; types=$?
bun test ./test; tests=$?
[ $types = 0 ] && [ $tests = 0 ]
