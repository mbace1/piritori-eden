// Broad cut silhouettes and a sparse second ink stroke, Art Bible section 5.
// Labels carry every action; these symbols never carry a rule alone.
const paths={
 attack:'M9 41 18 27 20 11 27 8 29 25 34 12 40 14 38 29 46 24 52 30 45 43 34 54 20 52Z',
 move:'M7 24 36 23 35 12 57 31 36 49 36 38 8 39Z',
 brace:'M12 10 32 5 53 12 50 34 41 48 30 57 17 45 10 31Z M21 17 31 14 44 18 41 34 30 45 22 33Z',
 item:'M24 7 40 7 40 17 45 24 46 51 40 57 20 56 17 49 19 24 24 17Z M25 32 38 32 38 39 25 39Z',
 reload:'M17 18 17 7 4 21 18 32 18 23 C40 15 52 31 43 44 L48 50 C64 29 44 5 17 18Z M21 37 34 35 38 58 24 60Z',
 offer:'M12 8 40 8 40 24 34 24 34 14 18 14 18 50 34 50 34 42 40 42 40 56 12 56Z M30 28 46 28 46 20 60 33 46 46 46 38 30 38Z',
 help:'M5 32 20 21 32 30 42 21 59 31 48 49 35 56 17 49Z M21 31 32 42 42 31',
 extract:'M10 8 38 5 39 22 30 23 29 15 19 17 20 49 30 49 30 43 39 43 40 57 10 57Z M27 29 46 28 45 19 61 34 45 48 45 39 28 40Z',
 boots:'M14 8 32 9 30 35 49 42 53 52 47 57 10 55 8 43Z M9 48 50 49',
 medical:'M10 16 23 16 24 8 41 8 42 16 55 17 54 54 9 55Z M27 25 37 25 37 33 45 33 45 41 37 41 37 49 27 49 27 41 19 41 19 33 27 33Z',
 light:'M22 8 41 8 44 17 51 22 52 54 13 55 12 24 19 18Z M22 32 42 32 41 44 22 45Z',
 'baseball-bat':'M42 4 51 11 25 45 22 49 15 59 8 54 18 43 20 40Z',
 hands:'M12 26 17 20 24 21 25 15 33 14 35 19 42 18 45 24 51 25 54 33 51 46 42 56 23 56 14 46 9 34Z M22 33 23 41 M31 31 32 41 M40 32 41 41',
 'tire-iron':'M46 5 56 10 54 17 47 14 19 55 11 60 6 54 40 10Z',
 pipe:'M47 5 57 13 17 57 7 49Z M41 12 50 20',
 baton:'M48 4 57 11 28 45 14 60 5 52 19 38Z M19 38 28 46',
 chain:'M44 4 56 9 55 20 46 24 47 33 38 38 38 47 28 50 25 59 12 58 8 48 15 40 24 41 26 32 34 29 35 19 41 15Z M46 11 44 16 49 16Z M17 47 16 52 21 51Z M34 35 31 40 36 40Z',
 'folding-knife':'M44 4 54 6 48 29 33 43 27 39 17 58 10 55 9 48 24 31 29 33Z',
 'first-handgun':'M6 18 53 16 58 22 54 31 37 32 33 38 29 38 26 54 13 51 19 32 6 31Z M30 31 29 35 33 35 35 31Z',
 shove:'M6 12 15 9 18 30 24 33 23 42 16 41 9 54 4 50 9 36Z M28 25 42 25 42 14 60 32 42 50 42 39 28 39Z',
 hold:'M4 24 22 22 22 42 4 40Z M25 15 34 12 44 16 52 17 58 26 58 39 51 50 38 53 26 48Z M35 22 51 23 M35 31 54 31 M35 40 51 40',
 throw:'M29 9 53 6 58 29 34 34Z M31 20 56 17 M4 26 21 23 M9 39 26 35 M5 53 24 47',
 go:'M5 24 26 18 58 19 59 28 38 30 39 36 35 47 20 51 5 46Z M27 30 38 30 M26 38 38 37',
 special:'M32 4 39 23 59 20 44 33 54 52 34 43 21 60 21 40 4 35 22 27Z',
 rest:'M7 33 14 33 14 40 54 40 54 30 60 30 59 57 53 57 53 48 14 48 14 57 7 57Z M17 24 29 23 32 36 18 36Z M34 29 49 28 52 36 34 36Z',
 end:'M13 9 53 31 14 55Z',
 kit:'M9 20 28 8 55 18 55 48 34 58 9 48Z M10 21 34 31 55 19 M34 31 34 58 M24 11 46 22 45 31',
 close:'M15 10 32 26 49 10 55 16 38 33 54 49 48 56 31 39 15 56 8 49 25 32 8 16Z'
};
export function icon(name){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 64 64');svg.setAttribute('aria-hidden','true');svg.classList.add('paper-icon');const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',paths[name==='lifted-handgun'?'first-handgun':name]||paths.kit);p.setAttribute('fill','currentColor');p.setAttribute('fill-rule','evenodd');p.setAttribute('stroke','#13191c');p.setAttribute('stroke-width','1.8');svg.append(p);return svg;}
