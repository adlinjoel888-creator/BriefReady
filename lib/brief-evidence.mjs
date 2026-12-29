// A line's origin belongs to that line, even if a user types text identical
// to an extracted quote. Editing a line removes its extracted origin.
export function extractedOrigins(confirmed) {
  return confirmed.map(item=>item.quote);
}

export function restoreOrigins(lines,origins,confirmed,source) {
  return lines.map((line,index)=>
    typeof origins?.[index]==='string' && origins[index]===line &&
    source.includes(line) && confirmed.some(item=>item.quote===line)
      ? line : null);
}

export function markEdited(origins,index) {
  return origins.map((origin,i)=>i===index?null:origin);
}
