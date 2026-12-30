// What each place looks like by night and by day (v4.150). Until then all five
// had one amber lamp, one drizzle and one white afternoon between them.
//
//   courtyard  Amber out of the passage, drizzle. By day a white sky.
//   street     Rain that means it, and shop signs in the wet: red and green
//              against the kiosk. By day the same rain.
//   quay       Moon and a cold deck lamp, mist blowing in off the water. By day
//              you cannot see the other side.
//   yard       Dry and still: a green tube in the workshop, a fire in an oil
//              drum. By day a low sun straight across it.
//   park       Lamps in mist and leaves coming down. By day clear and yellow.
//
// Plain numbers, so a test can read them. `rain` is [how much, how it leans,
// how fast]; `shade` and `shine` are what the film does to the dark and to the
// light; `key` is the light on people's faces; `pools` how readily the ground
// holds water (0 as in the courtyard, less is drier).
const NIGHT={
  warm:0xffa64d,sky:[0x7a90ae,0x12141a,.92],moon:[0xa3b8da,.95,[7,14,9]],back:0x05080e,fog:[0x0a121c,.026],
  rain:[1,.05,8.5],falling:0,mist:[1,0x5f7690],leaves:1,surface:'cobbles',wet:1,pools:0,tint:[1,1,1],
  shade:[.86,1,1.22],shine:[1.07,1,.92],key:[1,.80,.58],
};
const DAY={
  sky:[0xdfe9f2,0x5d574e,2.5],sun:[0xffe2bd,2.5,[-7,10.5,6.5]],back:0xaab8c0,fog:[0xaab8c0,.021],
  rain:[0,.05,8.5],falling:0,mist:[0,0xc4ced2],leaves:1,surface:'cobbles',wet:1,pools:0,tint:[1,1,1],
  shade:[.93,1,1.08],shine:[1.05,1,.93],key:[1,.94,.84],
};
export const LOOKS={
  courtyard:{night:{},day:{}},
  street:{
    night:{surface:'paving',rain:[1.9,.10,11],mist:[.7,0x6b6f92],leaves:.35,wet:1.25,pools:.06,sky:[0x7d86b8,0x14121c,.90],moon:[0x9aa4e0,.80,[7,14,9]],fog:[0x100f1e,.026],shade:[.96,.94,1.24],shine:[1.06,.99,.95],key:[1,.80,.64]},
    day:{surface:'paving',rain:[1.5,.10,11],leaves:.4,pools:.07,back:0x8d989f,fog:[0x8d989f,.030],sky:[0xcfdce6,0x54534f,2.5],sun:[0xe9eef2,1.0,[-7,10.5,6.5]],shade:[.92,1,1.10],shine:[1.01,1,.98],key:[.95,.97,1]},
  },
  quay:{
    night:{surface:'blocks',warm:0xffb46a,rain:[.45,.42,6.5],mist:[2.1,0x8aa6c4],leaves:.3,wet:1.05,sky:[0x7fa2c8,0x0f151d,1.0],moon:[0xb8d2f4,1.55,[8,11,-5]],fog:[0x10202e,.036],shade:[.78,1,1.30],shine:[.99,1,1.03],key:[.86,.93,1]},
    day:{surface:'blocks',tint:[.74,.78,.82],mist:[2.2,0xd9e2e4],leaves:.3,back:0xb4c1c6,fog:[0xb4c1c6,.034],sky:[0xd8e4ea,0x56605f,2.1],sun:[0xf6f0df,1.7,[7,9,-4]],shade:[.94,1,1.07],shine:[1,1,1],key:[.97,.98,1]},
  },
  yard:{
    night:{surface:'concrete',warm:0xffa24a,rain:[0,.05,8.5],mist:[.35,0x7d8a70],leaves:.25,wet:.62,pools:-.07,tint:[1.12,1.08,.96],sky:[0x86a090,0x141712,.80],moon:[0x9fbfb6,.70,[7,14,9]],fog:[0x0b120f,.022],shade:[.90,1.07,1.05],shine:[1.05,1.01,.90],key:[1,.84,.60]},
    day:{surface:'concrete',leaves:.3,wet:.5,pools:-.10,tint:[1.16,1.08,.96],back:0xc2d2da,fog:[0xd2cdbf,.017],sky:[0xcfe0f0,0x6b5a45,1.7],sun:[0xffc684,4.6,[-9,5.2,5.4]],shade:[.88,.98,1.14],shine:[1.09,1,.88],key:[1,.86,.64]},
  },
  park:{
    night:{surface:'gravel',warm:0xffb45a,rain:[0,.05,8.5],falling:1,mist:[2.2,0x7f9aa0],leaves:2.2,wet:.75,pools:-.05,sky:[0x7fa6a8,0x10181a,.95],moon:[0x9cc4cc,1.05,[6,13,8]],fog:[0x0c1a1e,.032],shade:[.84,1.04,1.14],shine:[1.09,1,.84],key:[1,.83,.56]},
    day:{surface:'gravel',falling:1,leaves:2.4,wet:.55,pools:-.09,tint:[1.14,1.05,.92],back:0xa9cbe0,fog:[0xbdd0d6,.015],sky:[0xcfe4f6,0x7a6a3c,2.0],sun:[0xfff0cc,4.0,[6.5,9.5,5.5]],shade:[.90,1,1.10],shine:[1.07,1.01,.90],key:[1,.93,.76]},
  },
};
/** The look of a place at this hour, whole. */
export const lookOf=(place,day=false)=>({...(day?DAY:NIGHT),...(LOOKS[place]??LOOKS.courtyard)[day?'day':'night']});
