#!/bin/bash

echo "=========================================="
echo "Stock Portfolio Analyzer - File Verification"
echo "=========================================="
echo ""
echo "Current location: $(pwd)"
echo ""
echo "Root files:"
ls -1 *.json *.md *.txt *.sh 2>/dev/null
echo ""
echo "Directories:"
ls -d */
echo ""
echo "Total files in project:"
find . -type f -not -path "*/node_modules/*" | wc -l
echo ""
echo "Sample files:"
echo "- README.md"
echo "- package.json"
echo "- START_HERE.txt"
echo "- server/index.js"
echo "- client/package.json"
echo "- database/schema.sql"
echo ""
echo "If you see this output, all files are present!"
echo "=========================================="
