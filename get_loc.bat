@echo off
python count_loc.py > final_loc.txt 2>&1
type final_loc.txt
