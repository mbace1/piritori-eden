// Why a choice is closed, in the words a player has met (state.js `requirementStatus` gives the reason in the
// rules' own terms). Pure: web/test/locks.mjs reads every requirement in the content through it.

const DONE = {
  'first purchase made': 'you bought the first pack', 'toko van pattern': 'you know which van is empty',
  'thursday cut': 'you took money to keep quiet', 'thursday route': 'you took the tram route over',
  'kello sold': 'you sold Kello', 'kello told toko': 'you told Toko about Kello', 'kello named': 'you know who Kello is',
  'honest ending open': 'you asked what Eden costs', 'mccormicks know skim': 'the McCormicks know about your cut',
  'mccormick escort': 'you stood with the McCormicks', 'jade warehouse': 'you took Mei Lan’s warehouse',
  'road accordion lookout': 'the accordion player keeps watch for you',
};
const s = (n, one, many = `${one}s`) => `${n} ${+n === 1 ? one : many}`;

/** `name` turns an id (jade_lantern_network, jaska) into what people call it. */
export function whyLocked(reason, name = id => id) {
  const rules = [
    [/^deployed-crew >= (\d+)$/, n => `needs ${n} of your crew with you`],
    [/^fighters >= (\d+)$/, n => `needs ${n} who can fight`],
    [/^chapter-best >= /, () => 'needs a better ending to this chapter'],
    [/^fights-today < (\d+)$/, n => `already ${s(n, 'fight')} today`],
    [/^crew-critical >= 1$/, () => 'only if somebody is badly hurt'],
    [/^missing-crew >= 1$/, () => 'only if somebody is missing'],
    [/^arrested-crew >= 1$/, () => 'only if the police have somebody'],
    [/^stock \S+ >= (\d+)$/, n => `needs ${s(n, 'pack')} on you`],
    [/^cash >= (\d+)$/, n => `needs €${n}`],
    [/^markka > 0$/, () => 'needs old money'],
    [/^markka >= (\d+)$/, n => `needs ${n} mk in old money`],
    [/^intel >= (\d+)$/, n => `needs ${s(n, 'thing')} worth knowing`],
    [/^relationship (\S+) >= 0$/, who => `not while ${name(who)} is against you`],
    [/^relationship (\S+) >= (\d+)$/, who => `needs ${name(who)} to trust you more`],
    [/^obligation (\S+) >= \d+$/, who => `only if you owe ${name(who)} a favour`],
    [/^requires an? (.+)$/, role => `needs a ${role} with you`],
    [/^requires (.+)$/, what => `only if ${DONE[what] ?? what}`],
    [/^not after (.+)$/, what => `not after ${DONE[what] ?? what}`],
  ];
  for (const [test, say] of rules) { const found = reason.match(test); if (found) return say(...found.slice(1)); }
  return reason;
}
