test-all:
    node --test "src/**/*.test.ts"

test FILE:
    node --test {{ FILE }}

test-day YEAR DAY:
    node --test src/solvers/{{ YEAR }}/`printf "%02d" "{{ DAY }}"`.test.ts

run YEAR DAY EXTRA='':
    ./aoc --year {{ YEAR }} --day {{ DAY }} --input inputs/{{ YEAR }}-`printf "%02d" "{{ DAY }}"`.txt {{ EXTRA }}