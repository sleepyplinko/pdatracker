const P  = (name, base = {}, skills = {}, loadout = []) => ({ name, base, skills, loadout });
const G  = (name, members) => ({ name, members });
const W  = (x) => ["Weapon", x];
const WR = (...xs) => xs.length === 1 ? ["Weapon", xs[0] + " (Random)"]
                                      : xs.map(x => ["Weapon", x + " (Random)"]);
const A  = (x) => ["Ammo Loaded", x];
const M  = (x) => ["Magazine Loaded", x];

const STD   = { Strength: "0.2x", "Aim Time Multiplier": "2.35x", "Reload Speed Multiplier": "2x", "Aim Slowdown": "0.3x" };
const ROGUE = { "Aim Time Multiplier": "1.9x", "Aim Slowdown": "0.5x" };
const ROGUE_LOADOUT = WR("Kitchen Knife", "Frying Pan", "Hammer", "Pipe", "Ice Pick", "Crowbar");

const PDA_DATA = {
  tools: [
    {
      name: "PISTOLS",
      tiers: {
        1: [
        ["PB Silenced Makarov", { img: "images/tools/pb-silenced-makarov.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x18mm Makarov",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.2x",
          "AIM TIME": "1.15",
          "SWITCH TIME": "0.11s",
          "RPM": "200",
          "ALERT RADIUS": "50",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "17",
          "MINIMUM SPREAD": "1",
          "SPREAD INCREMENT": "0.35",
          "SPREAD DECREASE": "1.5/0.1s",
          "EQUIP TIME": "0.65s",
          "WEIGHT": "0.25"
        }, comment: "" }],
        ["Glock 18", { img: "images/tools/glock-18.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x19mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "0.7x",
          "AIM TIME": "0.5",
          "SWITCH TIME": "0.05s",
          "RPM": "1000",
          "ALERT RADIUS": "300",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "2.5",
          "SPREAD INCREMENT": "0.15",
          "SPREAD DECREASE": "0.4/0.1s",
          "EQUIP TIME": "0.75s",
          "WEIGHT": "0.25"
        }, comment: "The most popular handgun amongst the lowest ranking of civilians.. GLOCK 18! A tiny machine gun for handguns.. Uses 9mm and can be quite threatening, so it's no surprise it became a choice for the civilians." }],
        ["ZVI Kevin M", { img: "images/tools/zvi-kevin-m.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x18mm Makarov",
          "AUTO": "NO",
          "BURST": "NO",
          "STRENGTH": "2x",
          "AIM TIME": "0.4",
          "SWITCH TIME": "0.24s",
          "RPM": "250",
          "ALERT RADIUS": "125",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "10",
          "MINIMUM SPREAD": "3.5",
          "SPREAD INCREMENT": "0.75",
          "SPREAD DECREASE": "0.4/0.1s",
          "EQUIP TIME": "0.25s",
          "WEIGHT": "0.25"
        }, comment: "BERETTA GLOCK KEVIN???" }],
        ["USFA Zip .22", { img: "images/tools/usfa-zip-22.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": ".22lr",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1x",
          "AIM TIME": "0.5",
          "SWITCH TIME": "0.05s",
          "RPM": "450",
          "ALERT RADIUS": "75",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "30",
          "MINIMUM SPREAD": "0.5",
          "SPREAD INCREMENT": "0.3",
          "SPREAD DECREASE": "0.03/0.1s",
          "EQUIP TIME": "0.5s",
          "WEIGHT": "0.25"
        }, comment: "So tactical in it's design and ergo, a pretty big handgun compared to others, 17-round magazine for your safety.. Accepts many bullet types so that's a neat trait about this pistol." }],
        ["M45A1", { img: "images/tools/m45a1.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": ".45ACP",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.2x",
          "AIM TIME": "1",
          "SWITCH TIME": "0.1s",
          "RPM": "325",
          "ALERT RADIUS": "150",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "1",
          "SPREAD INCREMENT": "0.05",
          "SPREAD DECREASE": "1.5/0.1s",
          "EQUIP TIME": "0.75s",
          "WEIGHT": "0.25"
        }, comment: "Sweet .45 ACP! M1911s were outdated so M45A1s became more popular instead, a pretty odd choice since these weapons were honestly kind of forgotten even for their intended replacement. You'll find some of these amongst scavengers instead." }],
        ["PM Makarov", { img: "images/tools/pm-makarov.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x18mm Makarov",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.3x",
          "AIM TIME": "0.8",
          "SWITCH TIME": "0.08s",
          "RPM": "200",
          "ALERT RADIUS": "235",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "0.75",
          "SPREAD INCREMENT": "0.425",
          "SPREAD DECREASE": "1.5/0.1s",
          "EQUIP TIME": "0.45s",
          "WEIGHT": "0.25"
        }, comment: "" }],
        ["Skorpion", { img: "images/tools/skorpion.webp", stats: {
          "CALIBER TYPE": ".32 ACP | 9x19mm | 9x18mm Makarov",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "0.8x",
          "AIM TIME": "0.25",
          "SWITCH TIME": "0.03s",
          "RPM": "700",
          "ALERT RADIUS": "200",
          "RELOAD MODIFIER": "0.8",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "2",
          "SPREAD INCREMENT": "0.2",
          "SPREAD DECREASE": "1/0.1s",
          "EQUIP TIME": "0.25s"
        }, comment: "Incredibly light, like it literally takes up almost no space at all without magazine, don't know how the components got that light but don't expect the performance of the weapon to be anything good though." }],
        ["SIG Sauer P250", { img: "images/tools/sig-sauer-p250.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x19mm | .45ACP | .22lr | .357 SIG",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1x",
          "AIM TIME": "0.5",
          "SWITCH TIME": "0.05s",
          "RPM": "500",
          "ALERT RADIUS": "300",
          "RELOAD MODIFIER": "0.75",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "1",
          "SPREAD INCREMENT": "0.5",
          "SPREAD DECREASE": "0.75/0.1s",
          "EQUIP TIME": "0.75s",
          "WEIGHT": "0.5"
        }, comment: "This pistol is a menace. No seriously, it's really popular for whatever reason. Everyone loves these and nobody really knows why, is it because of it's incredible ergonomics? The fact that there's 5 different extended magazines available for it? Or that it accepts almost every single pistol bullet possible?\n\nMysteries that time will.. probably never tell." }]
        ],
        2: [
        ["OTs-33 Pernach", { img: "images/tools/ots-33-pernach.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x18mm Makarov",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "0.75x",
          "AIM TIME": "0.4",
          "SWITCH TIME": "0.04s",
          "RPM": "800",
          "ALERT RADIUS": "400",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "2.75",
          "SPREAD INCREMENT": "0.3",
          "SPREAD DECREASE": "0.4/0.1s",
          "EQUIP TIME": "0.25s",
          "WEIGHT": "0.25"
        }, comment: "The most popular handgun amongst the lowest ranking of civilians.. GLOCK 18! A tiny machine gun for handguns.. Uses 9mm and can be quite threatening, so it's no surprise it became a choice for the civilians." }],
        ["OTs-02 Kiparis", { img: "images/tools/ots-02-kiparis.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x18mm Makarov",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1x",
          "AIM TIME": "1.125",
          "SWITCH TIME": "0.11s",
          "RPM": "800",
          "ALERT RADIUS": "250",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "2",
          "SPREAD INCREMENT": "0.2",
          "SPREAD DECREASE": "1/0.1s",
          "EQUIP TIME": "1.1s",
          "WEIGHT": "0.5"
        }, comment: "The OTS-02 Kiparis, a SMG currently in service by internal security of foreign embassies and police overseas. Currently its unknown how this weapon managed to appear in the city but more sighting of such weapon have been seen with citizens, with majority citing its accuracy and light design combined with cheap ammunition and maintenance." }],
        ["Beretta M9A3", { img: "images/tools/beretta-m9a3.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x19mm | .45ACP | .22lr",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.4x",
          "AIM TIME": "0.5",
          "SWITCH TIME": "0.05s",
          "RPM": "275",
          "ALERT RADIUS": "200",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "10",
          "MINIMUM SPREAD": "1",
          "SPREAD INCREMENT": "0.5",
          "SPREAD DECREASE": "0.4/0.1s",
          "EQUIP TIME": "0.25s",
          "WEIGHT": "0.5"
        }, comment: "So tactical in it's design and ergo, a pretty big handgun compared to others, 17-round magazine for your safety.. Accepts many bullet types so that's a neat trait about this pistol." }],
        ["Ashot", { img: "images/tools/ashot.webp", stats: {
          "CALIBER TYPE": ".410",
          "AUTO": "NO",
          "BURST": "NO",
          "STRENGTH": "1.45x",
          "AIM TIME": "0.5",
          "SWITCH TIME": "0.4s",
          "RPM": "150",
          "ALERT RADIUS": "600",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "9.5",
          "MINIMUM SPREAD": "5.5",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.15/0.05s",
          "EQUIP TIME": "0.25s",
          "WEIGHT": "0.25"
        }, comment: "" }],
        ["Warne Eclipse II", { img: "images/tools/warne-eclipse-ii.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": ".45ACP | 10x25mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.4x",
          "AIM TIME": "0.65",
          "SWITCH TIME": "0.75s",
          "RPM": "275",
          "ALERT RADIUS": "300",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "13",
          "MINIMUM SPREAD": "0.75",
          "SPREAD INCREMENT": "0.4",
          "SPREAD DECREASE": "1.5/0.1s",
          "EQUIP TIME": "0.75s",
          "WEIGHT": "0.5"
        }, comment: "" }]
        ],
        3: [
        ["FN Five-Seven", { img: "images/tools/fn-five-seven.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "5.7x28mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.4x",
          "AIM TIME": "0.75",
          "SWITCH TIME": "0.08s",
          "RPM": "360",
          "ALERT RADIUS": "500",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "16",
          "MINIMUM SPREAD": "2.25",
          "SPREAD INCREMENT": "0.05",
          "SPREAD DECREASE": "0.1/0.1s",
          "EQUIP TIME": "0.75s",
          "WEIGHT": "0.5"
        }, comment: "" }],
        ["Warne Super Jägare", { img: "images/tools/warne-super-j-gare.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": ".45ACP | 10x25mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.4x",
          "AIM TIME": "0.5",
          "SWITCH TIME": "0.05s",
          "RPM": "325",
          "ALERT RADIUS": "400",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "10",
          "MINIMUM SPREAD": "0.5",
          "SPREAD INCREMENT": "0.25",
          "SPREAD DECREASE": "0.1/0.05s",
          "EQUIP TIME": "1s",
          "WEIGHT": "0.25"
        }, comment: "" }],
        ["Stechkin APB", { img: "images/tools/stechkin-apb.webp", stats: {
          "CALIBER TYPE": "9x18mm Makarov",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "0.8x",
          "AIM TIME": "0.55",
          "SWITCH TIME": "0.06s",
          "RPM": "725",
          "ALERT RADIUS": "125",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "13",
          "MINIMUM SPREAD": "2.5",
          "SPREAD INCREMENT": "0.175",
          "SPREAD DECREASE": "0.55/0.1s",
          "EQUIP TIME": "0.4s",
          "WEIGHT": "0.5"
        }, comment: "A fully automatic 9x18mm handgun designed as a replacement to the inferior Makarov PM for usage by state special forces. While still relatively heavy and cumbersome, it's still lighter than its predecessor - the APS. This one comes attached with a foldable stock and a pistol suppressor. Quiet, somewhat accurate, yet still underwhelming due to the used caliber." }],
        ["H&K VP70", { img: "images/tools/handk-vp70.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x19mm",
          "AUTO": "NO",
          "BURST": "YES",
          "BURST DELAY": "0.2s",
          "BURST AMOUNT": "3",
          "BURST VOLLEY": "5",
          "STRENGTH": "1.25x",
          "AIM TIME": "0.75",
          "SWITCH TIME": "0.04s",
          "RPM": "1500",
          "ALERT RADIUS": "300",
          "RELOAD MODIFIER": "1.25",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "25",
          "MINIMUM SPREAD": "3",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.2/0.1s",
          "EQUIP TIME": "0.25s",
          "WEIGHT": "0.5"
        }, comment: "" }],
        ["H&K USP Compact", { img: "images/tools/handk-usp-compact.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": ".45ACP | .40 S&W | 9x19mm | .357 SIG",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.35x",
          "AIM TIME": "0.65",
          "SWITCH TIME": "0.07s",
          "RPM": "350",
          "ALERT RADIUS": "200",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "15",
          "MINIMUM SPREAD": "0.5",
          "SPREAD INCREMENT": "0.125",
          "SPREAD DECREASE": "0.1/0.1s",
          "EQUIP TIME": "0.75s",
          "WEIGHT": "0.5"
        }, comment: "The H&K USP Compact was formerly used by the 'Government' for it's high stopping power as well as the fact that they can utilize a variety of ammo types. Though it was eventually replaced by the H&K MP7 which had immense backlash due to the fact that President Tofuu thought it would be a good idea to replace a side arm with a submachine gun. A long debate was formed over this change where Tofuu tried to argue against the military on how the H&K MP7 classifies as a side-arm. He didn't win. Though instead of backing down, later that year he found the Beretta CX4 Storm and fell in love with it and thus chose that weapon instead for the military." }],
        ["Glock 19", { img: "images/tools/glock-19.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x19mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.4x",
          "AIM TIME": "0.75",
          "SWITCH TIME": "0.08s",
          "RPM": "500",
          "ALERT RADIUS": "400",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "2",
          "SPREAD INCREMENT": "0.075",
          "SPREAD DECREASE": "0.1/0.1s",
          "EQUIP TIME": "1s",
          "WEIGHT": "0.5"
        }, comment: "The GLOCK 19 is a popular choice within the average district, decent ergonomics, average stopping power, variety of magazine supports ranging from 17 rounds to 80 rounds. Though you'll only ever see 17-20 rounds as the higher capacity is unnecessary and reasonably expensive. It's accessible ammo further makes it a popular pick within the district. Despite the fact that it only fires 9x19mm. It was also popularized by the Beige Boxes a faction known for their army of cardboard \"armoured\" men with GLOCK 19s. They're pretty weak especially on the durability side admittedly but there's so many of them that it's almost uncountable, I guess that makes up for their quality." }],
        ["Ruger P345", { img: "images/tools/ruger-p345.webp", stats: {
          "CALIBER TYPE": ".45ACP",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "2x",
          "AIM TIME": "0.75",
          "SWITCH TIME": "0.08s",
          "RPM": "400",
          "ALERT RADIUS": "250",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "1.75",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.1/0.1s",
          "EQUIP TIME": "0.35s",
          "WEIGHT": "0.5"
        }, comment: "" }]
        ],
        4: [
        ["Glock 19 Roland Special", { img: "images/tools/glock-19-roland-special.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x19mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.65x",
          "AIM TIME": "1",
          "SWITCH TIME": "0.1s",
          "RPM": "550",
          "ALERT RADIUS": "300",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "25",
          "MINIMUM SPREAD": "1.5",
          "SPREAD INCREMENT": "0.05",
          "SPREAD DECREASE": "0.1/0.1s",
          "EQUIP TIME": "0.75s",
          "WEIGHT": "0.5"
        }, comment: "" }],
        ["AMT Hardballer", { img: "images/tools/amt-hardballer.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": ".45ACP",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "3x",
          "AIM TIME": "1",
          "SWITCH TIME": "0.1s",
          "RPM": "350",
          "ALERT RADIUS": "400",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "10",
          "MINIMUM SPREAD": "1",
          "SPREAD INCREMENT": "0.25",
          "SPREAD DECREASE": "0.1/0.05s",
          "EQUIP TIME": "1s",
          "WEIGHT": "0.25"
        }, comment: "The AMT Hardballer is a semi-automatic 1911-style pistol, famous for being the first pistol built entirely out of brushed stainless steel to prevent rust. It comes standard with competition-style modifications out of the factory, such as target sights, an extended slide release, and a wide target trigger. This variant is the most famous variant of the AMT Hardballer \"Long Slide\" variant, featuring a 7-inch barrel and slide. The Long Slide variant is a more sporty, target shooting focused variant to give target shooters a longer sight radius and enough muzzle weight to manage the strong recoil of .45 ACP. The name \"Hardballer\" derives it's name from it's intended use with standard 230-grain full metal jacket (FMJ) \"hardball\" military-grade ammunition." }],
        ["Chrome M9", { img: "images/tools/chrome-m9.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x19mm | .45ACP | 10x25mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "2.5x",
          "AIM TIME": "0.4",
          "SWITCH TIME": "0.04s",
          "RPM": "350",
          "ALERT RADIUS": "350",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "5",
          "MINIMUM SPREAD": "0.75",
          "SPREAD INCREMENT": "0.25",
          "SPREAD DECREASE": "0.4/0.1s",
          "EQUIP TIME": "0.5s",
          "WEIGHT": "0.5"
        }, comment: "Shine bright like a diamond" }]
        ],
        5: [
        ["Glock 17+", { img: "images/tools/glock-17-plus.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x19mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.9x",
          "AIM TIME": "0.5",
          "SWITCH TIME": "0.05s",
          "RPM": "575",
          "ALERT RADIUS": "50",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "10",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.35",
          "SPREAD DECREASE": "0.03/0.1s",
          "EQUIP TIME": "0s",
          "WEIGHT": "0.25"
        }, comment: "" }],
        ["Killer²", { stats: {
          "CALIBER TYPE": ".45ACP",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "4x",
          "AIM TIME": "0.7",
          "SWITCH TIME": "0.07s",
          "RPM": "450",
          "ALERT RADIUS": "400",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "10",
          "MINIMUM SPREAD": "0.5",
          "SPREAD INCREMENT": "0.25",
          "SPREAD DECREASE": "0.1/0.05s",
          "EQUIP TIME": "1s",
          "WEIGHT": "0.5"
        }, comment: "\"A .45 Long Slide, with laser sighting.\"\n\nThe KILLER2/Killer Second is a rare factory modification of the AMT Hardballer \"Long Slide\" variant produced in limited amounts and only sold to exclusive buyers. Although the KILLER2 included standard upgrades to the AMT Hardballer such as more ergonomics, lighter internals, and better durability, It's most prominent addition to the Hardballer is it's bulky, custom-built helium-neon laser-sight, being one of the very first laser sight technology ever developed." }]
        ]
      }
    },
    {
      name: "SUBMACHINE GUNS",
      tiers: {
        2: [
        ["PPSh-41", { img: "images/tools/ppsh-41.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "7.62x25mm Tokarev",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.1x",
          "AIM TIME": "1.25",
          "SWITCH TIME": "0.12s",
          "RPM": "1250",
          "ALERT RADIUS": "250",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "25",
          "MINIMUM SPREAD": "3",
          "SPREAD INCREMENT": "0.25",
          "SPREAD DECREASE": "0.1/0.1s",
          "EQUIP TIME": "1.5s",
          "WEIGHT": "0.5"
        }, comment: "" }],
        ["TEC-9", { img: "images/tools/tec-9.webp", stats: {
          "CALIBER TYPE": "9x19mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "0.85x",
          "AIM TIME": "0.65",
          "SWITCH TIME": "0.07s",
          "RPM": "1000",
          "ALERT RADIUS": "450",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "25",
          "MINIMUM SPREAD": "2",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.1/0.1s",
          "EQUIP TIME": "0.4s",
          "WEIGHT": "0.25"
        }, comment: "" }],
        ["UZI", { img: "images/tools/uzi.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": ".22lr | .45ACP | 9x19mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1x",
          "AIM TIME": "1.1",
          "SWITCH TIME": "0.11s",
          "RPM": "600",
          "ALERT RADIUS": "300",
          "RELOAD MODIFIER": "1.25",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "2.5",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.1/0.1s",
          "EQUIP TIME": "0.5s",
          "WEIGHT": "0.75"
        }, comment: "" }],
        ["Daewoo K1", { img: "images/tools/daewoo-k1.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "5.56x45mm NATO",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "0.85x",
          "AIM TIME": "0.8",
          "SWITCH TIME": "0.08s",
          "RPM": "720",
          "ALERT RADIUS": "350",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "1.5",
          "SPREAD INCREMENT": "0.15",
          "SPREAD DECREASE": "0.3/0.1s",
          "EQUIP TIME": "0.85s",
          "WEIGHT": "1"
        }, comment: "The top tier choice for scavengers, and is even the main gun used by some rank of civilians. Whether they stole from each other is unknown, it's light and accurate but also pretty poor in damage compared to other weapons that uses 5.56." }],
        ["H&K MP5K", { img: "images/tools/handk-mp5k.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x19mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "0.8x",
          "AIM TIME": "0.6",
          "SWITCH TIME": "0.06s",
          "RPM": "800",
          "ALERT RADIUS": "250",
          "RELOAD MODIFIER": "0.8",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "12",
          "MINIMUM SPREAD": "2.25",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.8/0.1s",
          "EQUIP TIME": "0.5s",
          "WEIGHT": "0.5"
        }, comment: "The MP5K is a much more compact version of the MP5, as if the weapon wasn't light enough it's now even lighter!\nSadly it can't chamber 10x25mm. But hopefully the weight and ergonomics make up for it." }],
        ["Micro Uzi", { img: "images/tools/micro-uzi.webp", stats: {
          "CALIBER TYPE": "9x19mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "0.7x",
          "AIM TIME": "0.5",
          "SWITCH TIME": "0.05s",
          "RPM": "1200",
          "ALERT RADIUS": "400",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "30",
          "MINIMUM SPREAD": "3.5",
          "SPREAD INCREMENT": "0.5",
          "SPREAD DECREASE": "0.1/0.1s",
          "EQUIP TIME": "0.25s",
          "WEIGHT": "0.25"
        }, comment: "It's fast and a beast, kind of like the Skorpion except it actually focuses a bit more on performance than being just light. It's performance and especially the spread isn't anything too surprising but it does have ridiculous firerate." }],
        ["Gepard 9mm", { img: "images/tools/gepard-9mm.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x18mm Makarov | 9x19mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "0.85x",
          "AIM TIME": "0.6",
          "SWITCH TIME": "0.06s",
          "RPM": "750",
          "ALERT RADIUS": "300",
          "RELOAD MODIFIER": "0.75",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "4",
          "SPREAD INCREMENT": "0.2",
          "SPREAD DECREASE": "0.05/0.1s",
          "EQUIP TIME": "0.65s",
          "WEIGHT": "0.75"
        }, comment: "A small and well-made SMG developed by and for foreign governments security forces. The way its configured allows it to easily hidden inside of a case or under a jacket while still providing comfortable and solid grip and ergonomics. Also has a small suppressor attached that helps mitigate your sound profile. All of which are also desired by hitmen or assassins.\n\nIts also built with the receiver of an AK. Because of that, it shares 50% of its parts with the AKS-74U" }],
        ["Sten MK II", { img: "images/tools/sten-mk-ii.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x19mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.3x",
          "AIM TIME": "0.9",
          "SWITCH TIME": "0.09s",
          "RPM": "550",
          "ALERT RADIUS": "350",
          "RELOAD MODIFIER": "0.75",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "1.25",
          "SPREAD INCREMENT": "0.05",
          "SPREAD DECREASE": "0.25/0.1s",
          "EQUIP TIME": "0.5s",
          "WEIGHT": "0.75"
        }, comment: "Beloved submachine gun, it's has a really modular handguard except you can't really find the mods for it sadly, well maybe somewhere in the future." }],
        ["HK SMG-II Prototype", { img: "images/tools/hk-smg-ii-prototype.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x19mm | 10x25mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.2x",
          "AIM TIME": "0.75",
          "SWITCH TIME": "0.08s",
          "RPM": "800",
          "ALERT RADIUS": "350",
          "RELOAD MODIFIER": "0.75",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "6",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.6",
          "SPREAD DECREASE": "0.2/0.1s",
          "EQUIP TIME": "0.25s",
          "WEIGHT": "1"
        }, comment: "" }]
        ],
        3: [
        ["B&T MP9", { img: "images/tools/bandt-mp9.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x19mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "0.9x",
          "AIM TIME": "0.4",
          "SWITCH TIME": "0.04s",
          "RPM": "900",
          "ALERT RADIUS": "350",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "3.25",
          "SPREAD INCREMENT": "0.085",
          "SPREAD DECREASE": "0.05/0.2s",
          "EQUIP TIME": "0.25s",
          "WEIGHT": "0.5"
        }, comment: "When Steyr sold the TMP in 2001, B&T said; \"I'd buy that!\", and bought they did. B&T bought the rights and designs to the Steyr TMP project for just.. 1 Australian shilling - essentially 1 dollar. No, i'm not kidding.\n\nBeing a development of the Steyr TMP, the MP9 is basically the Steyr TMP. Chambered in 9x19mm Parabellum, the MP9 is a polymer, corrosion-resistant machine pistol/PDW used by civillians and special forces for its simple design and ease of operability. Improvements on the TMP design includes a folding stock, integrated picatinny rail, and trigger safety." }],
        [".22LR AMR-180", { img: "images/tools/22lr-amr-180.webp", stats: {
          "CALIBER TYPE": ".22lr",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1x",
          "AIM TIME": "1.15",
          "SWITCH TIME": "0.11s",
          "RPM": "1200",
          "ALERT RADIUS": "150",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "7",
          "MINIMUM SPREAD": "0.85",
          "SPREAD INCREMENT": "0.15",
          "SPREAD DECREASE": "0.3/0.1s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "0.75"
        }, comment: "The .22lr AMR-180 is a fully automatic submachine gun with a distinct top-mounted flat pan drum magazine that enables it to hold 180 rounds of .22lr.\n\nThe AMR-180 was originally designed for military and law enforcement with the idea that repeated hits from .22lr would incapacitate targets without the danger of excessive over-penetration with larger calibres. Because it fires .22lr, the recoil is very stable and controllable even with it's high rpm, allowing the user to hit multiple accurate hits on targets." }],
        ["H&K MP7A1", { img: "images/tools/handk-mp7a1.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "4.6x30mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1x",
          "AIM TIME": "1",
          "SWITCH TIME": "0.1s",
          "RPM": "950",
          "ALERT RADIUS": "325",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "1.5",
          "SPREAD INCREMENT": "0.05",
          "SPREAD DECREASE": "0.1/0.1s",
          "EQUIP TIME": "1s",
          "WEIGHT": "0.75"
        }, comment: "" }],
        ["Timothy M1928", { img: "images/tools/timothy-m1928.webp", stats: {
          "CALIBER TYPE": ".45ACP",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.05x",
          "AIM TIME": "1.2",
          "SWITCH TIME": "0.12s",
          "RPM": "900",
          "ALERT RADIUS": "300",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "1.5",
          "SPREAD INCREMENT": "0.165",
          "SPREAD DECREASE": "0.05/0.05s",
          "EQUIP TIME": "1s",
          "WEIGHT": "1.25"
        }, comment: "" }],
        ["Colt 9mm SMG", { img: "images/tools/colt-9mm-smg.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x19mm",
          "AUTO": "YES",
          "BURST": "YES",
          "BURST DELAY": "0.1s",
          "BURST AMOUNT": "3",
          "BURST VOLLEY": "6",
          "STRENGTH": "1.1x",
          "AIM TIME": "0.7",
          "SWITCH TIME": "0.07s",
          "RPM": "1000",
          "ALERT RADIUS": "350",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "1.25",
          "SPREAD INCREMENT": "0.15",
          "SPREAD DECREASE": "0.1/0.2s",
          "EQUIP TIME": "0.5s",
          "WEIGHT": "0.5"
        }, comment: "The first of the 9mm ARs\n\nThe COLT 9MM and its models are built on the Colt M16 rifle platform. Developed in the early 80's, the COLT 9MM SMG was built to offer the same handling and ergonomics the M16 rifle gives while also being lightweight, portable, and using the more readily available 9x19mm Parabellum pistol rounds to law enforcement and special units.\n\nUnlike the direct inpingment gas system of the M16 rifle, the COLT 9MM used a more simpler, closed-bolt blowback gas system due to its smaller low-pressure pistol calibre." }],
        ["Aero Survival Rifle", { img: "images/tools/aero-survival-rifle.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "10x25mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.6x",
          "AIM TIME": "0.75",
          "SWITCH TIME": "0.08s",
          "RPM": "400",
          "ALERT RADIUS": "400",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "10",
          "MINIMUM SPREAD": "1",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.1/0.05s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "0.75"
        }, comment: "" }],
        ["PP-19 Bizon", { img: "images/tools/pp-19-bizon.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x18mm Makarov",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.2x",
          "AIM TIME": "0.75",
          "SWITCH TIME": "0.08s",
          "RPM": "680",
          "ALERT RADIUS": "400",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "30",
          "MINIMUM SPREAD": "2",
          "SPREAD INCREMENT": "0.075",
          "SPREAD DECREASE": "0.1/0.1s",
          "EQUIP TIME": "1.5s",
          "WEIGHT": "0.75"
        }, comment: "The PP-19 Bizon is a 9x18mm Makarov submachine gun developed in 1993. Interestingly, the engineering team behind the Bizon was led by the sons of the creators of the AK-47 and SVD. It is heavily based on the AKS-74u rifle, sharing 60% of it's parts with the AKS-74u.\n\nThe Bizon was developed from the Ministry of Internal Affairs' demand for a submachine gun designed for law enforcement and counter-terrorist units that require precise, accurate fire at close range. It's\n\nIt's most notable design feature is the large magazine capacity from it's compact size, made possible by the magazine's helical design that allows it to store 64 rounds of 9x18mm Makarov." }],
        ["SIG MPX", { img: "images/tools/sig-mpx.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x19mm | .45ACP",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.1x",
          "AIM TIME": "0.8",
          "SWITCH TIME": "0.08s",
          "RPM": "750",
          "ALERT RADIUS": "300",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "25",
          "MINIMUM SPREAD": "1.75",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.05/0.1s",
          "EQUIP TIME": "0.5s",
          "WEIGHT": "0.25"
        }, comment: "" }],
        ["UMP-45", { img: "images/tools/ump-45.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": ".45ACP | .40 S&W",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.25x",
          "AIM TIME": "1",
          "SWITCH TIME": "0.1s",
          "RPM": "600",
          "ALERT RADIUS": "300",
          "RELOAD MODIFIER": "0.8",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "1",
          "SPREAD INCREMENT": "0.05",
          "SPREAD DECREASE": "0.05/0.1s",
          "EQUIP TIME": "1s",
          "WEIGHT": "1"
        }, comment: "" }],
        ["H&K MP5 RIS", { img: "images/tools/handk-mp5-ris.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x19mm | 10x25mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.25x",
          "AIM TIME": "1.2",
          "SWITCH TIME": "0.12s",
          "RPM": "650",
          "ALERT RADIUS": "400",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "0.3",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.05/0.1s",
          "EQUIP TIME": "0.75s",
          "WEIGHT": "0.5"
        }, comment: "Beloved submachine gun, it's has a really modular handguard except you can't really find the mods for it sadly, well maybe somewhere in the future." }],
        ["DEVILSPAWN-BFC", { img: "images/tools/devilspawn-bfc.webp", picCredit: "wiki", "special": true, stats: {
          "CALIBER TYPE": ".45ACP | .40 S&W | 10x25mm",
          "AUTO": "NO",
          "BURST": "YES",
          "BURST DELAY": "0.1s",
          "BURST AMOUNT": "5",
          "BURST VOLLEY": "1",
          "STRENGTH": "1.25x",
          "AIM TIME": "0.75",
          "SWITCH TIME": "0.06s",
          "RPM": "1000",
          "ALERT RADIUS": "400",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "2",
          "SPREAD INCREMENT": "0.15",
          "SPREAD DECREASE": "0.25/0.1s",
          "EQUIP TIME": "1s",
          "WEIGHT": "0.75"
        }, comment: "Upgraded variant of the UZI. It is built and handcrafted with a rare exquisite iron. The gun could be seen around in black markets.. due to not being up to legal standards." }]
        ],
        4: [
        ["Spectre M4", { img: "images/tools/spectre-m4.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x19mm | .45ACP",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.5x",
          "AIM TIME": "1.25",
          "SWITCH TIME": "0.12s",
          "RPM": "850",
          "ALERT RADIUS": "300",
          "RELOAD MODIFIER": "1.25",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "30",
          "MINIMUM SPREAD": "2.5",
          "SPREAD INCREMENT": "0.05",
          "SPREAD DECREASE": "0.05/0.1s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "1"
        }, comment: "" }],
        ["Beretta CX4 Storm", { img: "images/tools/beretta-cx4-storm.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x19mm | .40 S&W | .45ACP",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.35x",
          "AIM TIME": "0.6",
          "SWITCH TIME": "0.06s",
          "RPM": "1000",
          "ALERT RADIUS": "450",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "25",
          "MINIMUM SPREAD": "1",
          "SPREAD INCREMENT": "0.125",
          "SPREAD DECREASE": "0.05/0.1s",
          "EQUIP TIME": "1s",
          "WEIGHT": "0.75"
        }, comment: "A submachine gun wielded by the higher class of the Government. People often forget that 30 round magazines exist for this gun since it's so commonly seen with 50 rounds. Hell even 92 rounds are likely seen more with it.\n\nTruth be told, it was originally issued for civilian defense. When Tofuu saw this in the manufacture and found it's performance stunning and hence, placed all his funding into making it mutually exclusive with the Government. Not even the Military utilizes this.\n\nSo the 30 round magazines are unfortunately lost in time, but you may find early birds wielding these tools. Mostly journalists, as they have bought it off the original owners for a hefty price. Consider yourself lucky for getting your hands on these tools." }],
        ["P90", { img: "images/tools/p90.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "5.7x28mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1x",
          "AIM TIME": "1.35",
          "SWITCH TIME": "0.14s",
          "RPM": "900",
          "ALERT RADIUS": "400",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "30",
          "MINIMUM SPREAD": "2.25",
          "SPREAD INCREMENT": "0.175",
          "SPREAD DECREASE": "0.1/0.1s",
          "EQUIP TIME": "1.5s",
          "WEIGHT": "1.25"
        }, comment: "" }],
        ["H&K MP7A1+", { img: "images/tools/handk-mp7a1-plus.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x19mm | .45ACP | .40 S&W",
          "AUTO": "YES",
          "BURST": "YES",
          "BURST DELAY": "0.15s",
          "BURST AMOUNT": "4",
          "BURST VOLLEY": "2",
          "STRENGTH": "1.5x",
          "AIM TIME": "0.5",
          "SWITCH TIME": "0.05s",
          "RPM": "1000",
          "ALERT RADIUS": "100",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "0.5",
          "SPREAD INCREMENT": "0.05",
          "SPREAD DECREASE": "0.1/0.1s",
          "EQUIP TIME": "1s",
          "WEIGHT": "1"
        }, comment: "" }]
        ],
        5: [
        ["CZ Skorpion EVO 3", { img: "images/tools/cz-skorpion-evo-3.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x19mm | .22lr",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "2x",
          "AIM TIME": "0.75",
          "SWITCH TIME": "0.08s",
          "RPM": "1150",
          "ALERT RADIUS": "400",
          "RELOAD MODIFIER": "3.5",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "2.5",
          "SPREAD INCREMENT": "0.035",
          "SPREAD DECREASE": "0.05/0.1s",
          "EQUIP TIME": "0.75s",
          "WEIGHT": "0.5"
        }, comment: "--" }],
        ["Military Kriss Vector", { img: "images/tools/military-kriss-vector.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x19mm | .45ACP | 10x25mm | .40 S&W | .357 SIG | .22lr | 7.62x25mm Tokarev",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.5x",
          "AIM TIME": "0.5",
          "SWITCH TIME": "0.05s",
          "RPM": "900",
          "ALERT RADIUS": "200",
          "RELOAD MODIFIER": "0.25",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "16",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.15",
          "SPREAD DECREASE": "0.05/0.1s",
          "EQUIP TIME": "0.5s",
          "WEIGHT": "1"
        }, comment: "" }],
        ["PP-19-01 Vityaz", { img: "images/tools/pp-19-01-vityaz.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x19mm | 7.62x25mm Tokarev",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.7x",
          "AIM TIME": "0.25",
          "SWITCH TIME": "0.03s",
          "RPM": "1000",
          "ALERT RADIUS": "300",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "1.5",
          "SPREAD INCREMENT": "0.05",
          "SPREAD DECREASE": "0.05/0.1s",
          "EQUIP TIME": "0.25s",
          "WEIGHT": "0.5"
        }, comment: "" }]
        ]
      }
    },
    {
      name: "RIFLES",
      tiers: {
        1: [
        ["AKS-74U", { img: "images/tools/aks-74u.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "5.45x39mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "0.75x",
          "AIM TIME": "0.5",
          "SWITCH TIME": "0.05s",
          "RPM": "650",
          "ALERT RADIUS": "300",
          "RELOAD MODIFIER": "0.75",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "4",
          "SPREAD INCREMENT": "0.05",
          "SPREAD DECREASE": "0.05/0.1s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "0.75"
        }, comment: "Popular weapon amongst the scavengers, light-weight rifle that uses 5.45. Pretty cheap weapon that gets the job done." }]
        ],
        2: [
        ["Savage Arms Axis II", { img: "images/tools/savage-arms-axis-ii.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": ".308 | 7.62x51mm NATO",
          "AUTO": "NO",
          "BURST": "NO",
          "STRENGTH": "1.2x",
          "AIM TIME": "1.25",
          "SWITCH TIME": "1s",
          "RPM": "80",
          "ALERT RADIUS": "500",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "0",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0",
          "SPREAD DECREASE": "0.08/0.07s",
          "EQUIP TIME": "1.75s",
          "WEIGHT": "1.25"
        }, comment: "One of the easiest sniper rifles to get your hands on, you can often find these at Watchtowers." }],
        ["Z-M LR-300", { img: "images/tools/z-m-lr-300.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "5.56x45mm NATO",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "0.9x",
          "AIM TIME": "1",
          "SWITCH TIME": "0.1s",
          "RPM": "700",
          "ALERT RADIUS": "350",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "21",
          "MINIMUM SPREAD": "0.75",
          "SPREAD INCREMENT": "0.35",
          "SPREAD DECREASE": "0.3/0.1s",
          "EQUIP TIME": "1s",
          "WEIGHT": "1"
        }, comment: "" }],
        ["SKS", { img: "images/tools/sks.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "7.62x39mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.5x",
          "AIM TIME": "1",
          "SWITCH TIME": "1s",
          "RPM": "125",
          "ALERT RADIUS": "400",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "16",
          "MINIMUM SPREAD": "0.25",
          "SPREAD INCREMENT": "0.15",
          "SPREAD DECREASE": "0.3/0.1s",
          "EQUIP TIME": "1s",
          "WEIGHT": "1"
        }, comment: "" }],
        ["9A-91", { img: "images/tools/9a-91.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x39mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "0.9x",
          "AIM TIME": "0.8",
          "SWITCH TIME": "0.08s",
          "RPM": "650",
          "ALERT RADIUS": "450",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "3",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.25/0.1s",
          "EQUIP TIME": "0.6s",
          "WEIGHT": "0.75"
        }, comment: "" }]
        ],
        3: [
        ["Colt M4A1", { img: "images/tools/colt-m4a1.webp", picCredit: "wiki", stats: {
          "MODE": "Underslung",
          "CALIBER TYPE": "5.56x45mm NATO",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.05x",
          "AIM TIME": "0.8",
          "SWITCH TIME": "0.08s",
          "RPM": "700",
          "ALERT RADIUS": "400",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "10",
          "MINIMUM SPREAD": "1",
          "SPREAD INCREMENT": "0.05",
          "SPREAD DECREASE": "0.1/0.2s",
          "EQUIP TIME": "1s",
          "WEIGHT": "1"
        }, comment: "Adopted by over 60 countries worldwide, and has been described as \"one of the defining firearms of the 21st century\". Hearing the word \"assault rifle\", a lot of people think of the M4A1 Carbine.\n\nThe M4A1 is a gas operated, select-fire carbine that is chambered to fire the 5.56x45 mm NATO cartridge. Also sometimes mistaken for an AR-15, in which its definitely is also mistaken for Assault Rifle, it's actually ArmyLife\n\nBeing a shortened, carbine version of the M16 platform, the M4A1 has been used for close quarters operations where the M16 would be too long and bulky to use effectively. It has been a compact, light, customizable, and accurate weapon. Like other firearms, failure to properly maintain the M4 can result in malfunctions. Funnily enough, 94% of military members found the M4 more efficient." }],
        ["Gaultier WA2000", { img: "images/tools/gaultier-wa2000.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "7.62x51mm NATO",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.25x",
          "AIM TIME": "1.4",
          "SWITCH TIME": "0.14s",
          "RPM": "250",
          "ALERT RADIUS": "350",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.25/0.1s",
          "EQUIP TIME": "1.5s",
          "WEIGHT": "1.25"
        }, comment: "" }],
        ["Galil ARM", { img: "images/tools/galil-arm.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "7.62x51mm NATO",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "0.675x",
          "AIM TIME": "1.25",
          "SWITCH TIME": "0.12s",
          "RPM": "500",
          "ALERT RADIUS": "550",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "40",
          "MINIMUM SPREAD": "3",
          "SPREAD INCREMENT": "0.25",
          "SPREAD DECREASE": "0.3/0.1s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "1"
        }, comment: "" }],
        ["L85A1 SA80", { img: "images/tools/l85a1-sa80.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "5.56x45mm NATO",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.4x",
          "AIM TIME": "1.25",
          "SWITCH TIME": "0.12s",
          "RPM": "625",
          "ALERT RADIUS": "500",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "2",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.25/0.1s",
          "EQUIP TIME": "1.75s",
          "WEIGHT": "1.25"
        }, comment: "" }],
        ["SVT-40", { img: "images/tools/svt-40.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "7.62x54mmR",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "0.95x",
          "AIM TIME": "1.2",
          "SWITCH TIME": "0.12s",
          "RPM": "200",
          "ALERT RADIUS": "550",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "12",
          "MINIMUM SPREAD": "0.75",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.3/0.1s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "1"
        }, comment: "" }],
        ["Mosin-Nagant", { img: "images/tools/mosin-nagant.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "7.62x54mmR",
          "AUTO": "NO",
          "BURST": "NO",
          "STRENGTH": "1.8x",
          "AIM TIME": "1.25",
          "SWITCH TIME": "0.65s",
          "RPM": "150",
          "ALERT RADIUS": "650",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "1.75",
          "SPREAD INCREMENT": "1.25",
          "SPREAD DECREASE": "0.1/0.5s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "1"
        }, comment: "The Mosin Nagant is a legendary, 5-shot bolt-action military rifle chambered in 7.62x54mmR. It is the longest running production military rifle, being developed in 1891 and still being produced after moving production to Peric and it's surrounding areas.\n\nIt's design is a simple bolt-action that uses a internal magazine that requires manual loading by hand or with the use of stripper clips.\n\nIn the decades following The Great Dummy War, millions of Mosin Nagant rifles were released as military surplus, making them an affordable and common leading to widespread use even to today in modern conflicts." }],
        ["AN-94", { img: "images/tools/an-94.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "5.45x39mm",
          "AUTO": "YES",
          "BURST": "YES",
          "BURST DELAY": "0.175s",
          "BURST AMOUNT": "2",
          "BURST VOLLEY": "15",
          "STRENGTH": "1x",
          "AIM TIME": "1.25",
          "SWITCH TIME": "0.12s",
          "RPM": "1800",
          "ALERT RADIUS": "450",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "35",
          "MINIMUM SPREAD": "3.2",
          "SPREAD INCREMENT": "0.125",
          "SPREAD DECREASE": "0.1/0.2s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "1.25"
        }, comment: "The AN-94 is a burst-fire, 5.45x39mm assault rifle designed as a replacement to the AK-74. But due to the complexity of it's design and it's high production cost, the AN-94 failed to replace the AK-74 and was used only in limited numbers as a special purpose weapon.\n\nThe AN-94 is known for it's unique \"hyperburst\" feature that allows it to shoot a 2-round burst so fast in quick succession at 1,800 RPM that they feel like a single shot to the shooter. A pulley system inside the AN-94 is used for the hyperburst feature. As a round is fired, the bolt carrier group moves back due the blowback system and pulls the pulley cable. The pulley then advances a new cartridge into the feeding mechanism while the bolt carrier group is still travelling back from the first shot, allowing for both rounds to impact almost instantenously. Because of the complex pulley and cable mechanism occupying the left side of the gun, the magazine is canted at an angle to the right.\n\nLegend says a stranded man in the south-west desert was saved by the AN-94 when he disassembled the gun, using the pulley system and bucket to draw water from the water well." }],
        ["VSK-94", { img: "images/tools/vsk-94.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x39mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.9x",
          "AIM TIME": "1",
          "SWITCH TIME": "0.1s",
          "RPM": "250",
          "ALERT RADIUS": "175",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "6",
          "MINIMUM SPREAD": "0.25",
          "SPREAD INCREMENT": "0.12",
          "SPREAD DECREASE": "0.3/0.1s",
          "EQUIP TIME": "1s",
          "WEIGHT": "1"
        }, comment: "" }],
        ["AKM", { img: "images/tools/akm.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "7.62x39mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1x",
          "AIM TIME": "1.25",
          "SWITCH TIME": "0.12s",
          "RPM": "750",
          "ALERT RADIUS": "400",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "30",
          "MINIMUM SPREAD": "3",
          "SPREAD INCREMENT": "0.05",
          "SPREAD DECREASE": "0.3/0.1s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "1"
        }, comment: "The AKM is a select-fire, 7.62x39mm assault rifle. It is a more lighter, cost-effective, and refined successor to the AK-47. A majority of the firearm remains the same as the AK-74 with the exception of a few key changes.\n\nLighter stamp metal sheets that made the receiver lighter, cheaper, and fast to produce, an angled cut on the muzzle brake to counteract the tendency for the AKM to climb during automatic fire, and a rate reducer to slow the cyclic rate for improving accuracy during sustained bursts.\n\nWhile the AKM was eventually superseded by the AK-74, millions of AKMs were still produced and exported. It remains in heavy use by military, police forces, criminals, and everyone alike around the world." }],
        ["L85A3 SA80", { img: "images/tools/l85a3-sa80.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "5.56x45mm NATO",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.1x",
          "AIM TIME": "1.25",
          "SWITCH TIME": "0.12s",
          "RPM": "675",
          "ALERT RADIUS": "500",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "2",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.25/0.1s",
          "EQUIP TIME": "1.75s",
          "WEIGHT": "1.5"
        }, comment: "The SA80 L85A3 is the most recent, upgraded iteration of the SA80 L85 rifle family. The upgrades focused on weight reduction, modularity improvement, and enhancing reliability.\n\nThe upgrades to the A3 from the A2 model include full-length picatinny rail,refinements in the upper receiver for better reliability, and finished with a durable FDE Cerakote finish, which is more resistant to wear than the A2's coating.\n\nDespite the upgrade to the weapons reliability, there is still the slim chance the weapon can jam due to the local manufacturer cutting costs during production." }],
        ["AS-VAL", { img: "images/tools/as-val.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x39mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1x",
          "AIM TIME": "0.75",
          "SWITCH TIME": "0.08s",
          "RPM": "650",
          "ALERT RADIUS": "100",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "16",
          "MINIMUM SPREAD": "1.5",
          "SPREAD INCREMENT": "0.05",
          "SPREAD DECREASE": "0.3/0.1s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "1"
        }, comment: "Along with it's sister weapon, the VSS Vintorez - the AS-VAL is a special purpose intergrally-suppressed semi-auto rifle chambered for the heavy, 250 grain subsonic 9x39mm SP-6.\n\nLike most descendants of the AK, it borrows a modified version of the Kalashnikov action - a gas-operated, rotating bolt mechanism. What differentiates it from most is its specially designed dual-chamber integrated suppressor. The resulting sound is significantly quieter than unsuppressed rifle even at a short distance that it sounds like an airsoft gun." }],
        ["Kuvalda OP-SKS", { img: "images/tools/kuvalda-op-sks.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "7.62x39mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.5x",
          "AIM TIME": "1",
          "SWITCH TIME": "0.1s",
          "RPM": "325",
          "ALERT RADIUS": "500",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "16",
          "MINIMUM SPREAD": "0.5",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.3/0.1s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "1"
        }, comment: "" }],
        ["M16A1", { img: "images/tools/m16a1.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "5.56x45mm NATO",
          "AUTO": "NO",
          "BURST": "YES",
          "BURST DELAY": "0.3s",
          "BURST AMOUNT": "3",
          "BURST VOLLEY": "5",
          "STRENGTH": "1.2x",
          "AIM TIME": "1.25",
          "SWITCH TIME": "0.04s",
          "RPM": "1400",
          "ALERT RADIUS": "500",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "2.25",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.1/0.3s",
          "EQUIP TIME": "1.5s",
          "WEIGHT": "1.25"
        }, comment: "" }],
        ["H&K PSG-1", { img: "images/tools/handk-psg-1.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "7.62x51mm NATO",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1x",
          "AIM TIME": "1",
          "SWITCH TIME": "0.1s",
          "RPM": "175",
          "ALERT RADIUS": "500",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "1",
          "SPREAD INCREMENT": "0.15",
          "SPREAD DECREASE": "0.1/0.2s",
          "EQUIP TIME": "1s",
          "WEIGHT": "1.25"
        }, comment: "" }],
        ["FAMAS G2", { img: "images/tools/famas-g2.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "5.56x45mm NATO",
          "AUTO": "YES",
          "BURST": "YES",
          "BURST DELAY": "0.15s",
          "BURST AMOUNT": "3",
          "BURST VOLLEY": "6",
          "STRENGTH": "0.9x",
          "AIM TIME": "0.65",
          "SWITCH TIME": "0.07s",
          "RPM": "1100",
          "ALERT RADIUS": "450",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "25",
          "MINIMUM SPREAD": "1.75",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.1/0.2s",
          "EQUIP TIME": "1.5s",
          "WEIGHT": "1"
        }, comment: "" }],
        ["FN FAL", { img: "images/tools/fn-fal.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "7.62x51mm NATO",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "0.95x",
          "AIM TIME": "1.25",
          "SWITCH TIME": "0.12s",
          "RPM": "375",
          "ALERT RADIUS": "600",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "4",
          "SPREAD INCREMENT": "0.25",
          "SPREAD DECREASE": "0.25/0.1s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "1.25"
        }, comment: "" }],
        ["SV-98", { img: "images/tools/sv-98.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "7.62x54mmR",
          "AUTO": "NO",
          "BURST": "NO",
          "STRENGTH": "1.65x",
          "AIM TIME": "1",
          "SWITCH TIME": "0.75s",
          "RPM": "300",
          "ALERT RADIUS": "500",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "0",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0",
          "SPREAD DECREASE": "0.08/0.07s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "1"
        }, comment: "" }],
        ["H&K G36C", { img: "images/tools/handk-g36c.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "5.56x45mm NATO",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.2x",
          "AIM TIME": "1.25",
          "SWITCH TIME": "0.12s",
          "RPM": "750",
          "ALERT RADIUS": "450",
          "RELOAD MODIFIER": "0.75",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "25",
          "MINIMUM SPREAD": "2.5",
          "SPREAD INCREMENT": "0.09",
          "SPREAD DECREASE": "0.1/0.1s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "1.5"
        }, comment: "The H&K G36C is a variant of the G36 5.56x45mm assault rifle. The C meaning \"compact\" as this variant is designed for special forces, police units, and vehicle crews who require the stopping power of a rifle in a concealable, submachine gun sized package.\n\nUnlike the full length G36, the G36C has a shorter ~50cm length with the stock folded and lighter weight. The \"C\" also replaces the iconic built-in optical scope with a Picatinny rail system for mounting various scopes and optics." }],
        ["AUG A1", { img: "images/tools/aug-a1.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "5.56x45mm NATO",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.325x",
          "AIM TIME": "1.4",
          "SWITCH TIME": "0.14s",
          "RPM": "625",
          "ALERT RADIUS": "400",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "15",
          "MINIMUM SPREAD": "1.5",
          "SPREAD INCREMENT": "0.175",
          "SPREAD DECREASE": "0.25/0.1s",
          "EQUIP TIME": "1.5s",
          "WEIGHT": "1.25"
        }, comment: "The AUG A1 is a 5.56x45mm, bullpup rifle. It features an integrated 1.5x optical scope with a signature \"donut\" reticle and a folding forward grip. The AUG A1 was a trendsetter for bullpup guns, largely popularizing the design.\n\nThe main advantage of this bullpup design is it's weight distribution. The design places the rifle's main components towards the rear of the gun around the \"stock\" area, providing excellent balance and allowing for a full-length barrel inside a manueverable and compact frame.\n\nIt's highly modular with 6 main interchangable groups being; the barrel, receiver + optic, bolt carrier group, trigger mechanism, stock, and magazine. The rifle can be quickly field-stripped allowing it to adapt into a variety of configurations depending on the situation it's needed for." }],
        ["AK74", { img: "images/tools/ak74.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "5.45x39mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.075x",
          "AIM TIME": "1",
          "SWITCH TIME": "0.1s",
          "RPM": "700",
          "ALERT RADIUS": "350",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "25",
          "MINIMUM SPREAD": "3",
          "SPREAD INCREMENT": "0.075",
          "SPREAD DECREASE": "0.3/0.1s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "1"
        }, comment: "The \"wounded Soldier\" strategy says that by wounding the enemy soldiers, it would require more military personnel to carry them off the battlefield. Thus, putting more enemy combatants out of action than a killed one. When the team behind the AK platform realized this, they made the 5.45x39mm cartridge alongside the AK-74. The idea was that the AK-47 and AKM's 7.62x39mm would be too fatal against enemy soldiers, opting for the smaller 5.45x39mm calibre as a replacement to injure the enemy rather than fatally wounding one.\n\nThe AK-74, developed in 1974, is an adaptation of its predecessor, the AKM, sharing around 50% of its parts. It featured several design improvements from the AKM, most of these from converting the design from 7.62x39mm to 5.45.39mm.\n\nNot to be confused with the 1947 AK-47, of course. The numbers being flipped is pure coincidence." }],
        ["FN F2000", { img: "images/tools/fn-f2000.webp", stats: {
          "CALIBER TYPE": "5.56x45mm NATO",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.2x",
          "AIM TIME": "0.65",
          "SWITCH TIME": "0.07s",
          "RPM": "550",
          "ALERT RADIUS": "525",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "7",
          "MINIMUM SPREAD": "1.5",
          "SPREAD INCREMENT": "0.2",
          "SPREAD DECREASE": "0.25/0.1s",
          "EQUIP TIME": "0.85s",
          "WEIGHT": "1.25"
        }, comment: "" }]
        ],
        4: [
        ["AK12", { img: "images/tools/ak12.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "5.45x39mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.2x",
          "AIM TIME": "0.9",
          "SWITCH TIME": "0.09s",
          "RPM": "725",
          "ALERT RADIUS": "425",
          "RELOAD MODIFIER": "0.75",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "3",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.3/0.1s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "1.25"
        }, comment: "" }],
        ["OTs-14 Groza", { img: "images/tools/ots-14-groza.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x39mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.3x",
          "AIM TIME": "1.25",
          "SWITCH TIME": "0.12s",
          "RPM": "725",
          "ALERT RADIUS": "500",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "24",
          "MINIMUM SPREAD": "1.5",
          "SPREAD INCREMENT": "0.075",
          "SPREAD DECREASE": "0.1/0.1s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "0.75"
        }, comment: "None" }],
        ["Remington 700", { img: "images/tools/remington-700.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": ".308 | 7.62x51mm NATO",
          "AUTO": "NO",
          "BURST": "NO",
          "STRENGTH": "2x",
          "AIM TIME": "1.8",
          "SWITCH TIME": "1.25s",
          "RPM": "80",
          "ALERT RADIUS": "700",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "0",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0",
          "SPREAD DECREASE": "0.08/0.07s",
          "AIM SLOWDOWN": "-19.999999999999996%",
          "EQUIP TIME": "1.5s",
          "WEIGHT": "1.5"
        }, comment: "" }],
        ["KAC SR-25", { img: "images/tools/kac-sr-25.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "7.62x51mm NATO",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.1x",
          "AIM TIME": "1.25",
          "SWITCH TIME": "0.12s",
          "RPM": "275",
          "ALERT RADIUS": "700",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "2.5",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.25/0.1s",
          "AIM SLOWDOWN": "-19.999999999999996%",
          "EQUIP TIME": "1s",
          "WEIGHT": "1.5"
        }, comment: "" }],
        ["L96A1", { img: "images/tools/l96a1.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "7.62x51mm NATO",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "2.35x",
          "AIM TIME": "1.5",
          "SWITCH TIME": "0.15s",
          "RPM": "55",
          "ALERT RADIUS": "500",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "0",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0",
          "SPREAD DECREASE": "0.08/0.07s",
          "AIM SLOWDOWN": "-40%",
          "EQUIP TIME": "1.5s",
          "WEIGHT": "1.5"
        }, comment: "" }],
        ["Magpul Masada", { img: "images/tools/magpul-masada.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "5.56x45mm NATO",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.15x",
          "AIM TIME": "0.9",
          "SWITCH TIME": "0.09s",
          "RPM": "750",
          "ALERT RADIUS": "300",
          "RELOAD MODIFIER": "0.15",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "25",
          "MINIMUM SPREAD": "1.5",
          "SPREAD INCREMENT": "0.075",
          "SPREAD DECREASE": "0.1/0.1s",
          "EQUIP TIME": "0.65s",
          "WEIGHT": "1"
        }, comment: "" }],
        ["H&K G11", { img: "images/tools/handk-g11.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "4.73x33mm",
          "AUTO": "YES",
          "BURST": "YES",
          "BURST DELAY": "0.225s",
          "BURST AMOUNT": "3",
          "BURST VOLLEY": "0",
          "STRENGTH": "1x",
          "AIM TIME": "1.25",
          "SWITCH TIME": "0.12s",
          "RPM": "2500",
          "ALERT RADIUS": "500",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "25",
          "MINIMUM SPREAD": "1",
          "SPREAD INCREMENT": "0.05",
          "SPREAD DECREASE": "0.1/0.07s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "1.25"
        }, comment: "" }],
        ["R11 RSASS", { img: "images/tools/r11-rsass.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "7.62x51mm NATO",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.25x",
          "AIM TIME": "1.1",
          "SWITCH TIME": "0.11s",
          "RPM": "225",
          "ALERT RADIUS": "350",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.25",
          "SPREAD DECREASE": "0.25/0.1s",
          "AIM SLOWDOWN": "-19.999999999999996%",
          "EQUIP TIME": "1.5s",
          "WEIGHT": "1.25"
        }, comment: "" }],
        ["AAC Honey Badger", { img: "images/tools/aac-honey-badger.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": ".300 Blackout",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.2x",
          "AIM TIME": "1",
          "SWITCH TIME": "0.1s",
          "RPM": "800",
          "ALERT RADIUS": "200",
          "RELOAD MODIFIER": "1.2",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "1.25",
          "SPREAD INCREMENT": "0.05",
          "SPREAD DECREASE": "0.1/0.1s",
          "EQUIP TIME": "1s",
          "WEIGHT": "1"
        }, comment: "" }],
        ["Konstantinov", { img: "images/tools/konstantinov.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "7.62x39mm | 5.45x39mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.15x",
          "AIM TIME": "0.9",
          "SWITCH TIME": "0.09s",
          "RPM": "675",
          "ALERT RADIUS": "300",
          "RELOAD MODIFIER": "1.4",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "8",
          "MINIMUM SPREAD": "3.75",
          "SPREAD INCREMENT": "0.05",
          "SPREAD DECREASE": "0.08/0.1s",
          "EQUIP TIME": "0.5s",
          "WEIGHT": "0.25"
        }, comment: "The prime example of good idea, ugly in practice. Alexander Konstantinov aimed to create a rifle that was highly controllable during off-hand automatic fire. For this, he introduced the unique and unconventional design known as the \"inverted bullpup\", the pistol grip being above the receiver was made to achieve this. The Konstantinov SA-01 has a gas-operated, rotating bolt mechanism similar to the AK.\n\nUndergoing testing, the Konstantinov SA-01's results indicated that the rifle sustained \"sufficient operability\" and that the principles of its design were effective. However, the inverted bullpup design was deemed to radical and unwieldly, which led to its discontinuation for more conventional designs.\n\nStill, a hand-few of rare prototypes that remained from its testing phase ended up in the hands of a lucky few, including one in the normal city." }],
        ["Henry 45-70", { img: "images/tools/henry-45-70.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": ".45-70 | .410",
          "AUTO": "NO",
          "BURST": "NO",
          "STRENGTH": "1.35x",
          "AIM TIME": "1",
          "SWITCH TIME": "0.6s",
          "RPM": "200",
          "ALERT RADIUS": "450",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "8",
          "MINIMUM SPREAD": "0.3",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.25/0.1s",
          "EQUIP TIME": "0.75s",
          "WEIGHT": "1"
        }, comment: "" }],
        ["M14 EBR", { img: "images/tools/m14-ebr.webp", stats: {
          "CALIBER TYPE": "7.62x51mm NATO",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "0.85x",
          "AIM TIME": "1.25",
          "SWITCH TIME": "0.12s",
          "RPM": "500",
          "ALERT RADIUS": "500",
          "RELOAD MODIFIER": "1.5",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "30",
          "MINIMUM SPREAD": "4.25",
          "SPREAD INCREMENT": "0.5",
          "SPREAD DECREASE": "0.1/0.07s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "1.25"
        }, comment: "" }],
        ["SCAR-L", { img: "images/tools/scar-l.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "5.56x45mm NATO",
          "AUTO": "YES",
          "BURST": "YES",
          "BURST DELAY": "0.175s",
          "BURST AMOUNT": "3",
          "BURST VOLLEY": "5",
          "STRENGTH": "1.4x",
          "AIM TIME": "1",
          "SWITCH TIME": "0.1s",
          "RPM": "625",
          "ALERT RADIUS": "500",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "1.75",
          "SPREAD INCREMENT": "0.075",
          "SPREAD DECREASE": "0.2/0.5s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "0.75"
        }, comment: "" }],
        ["AEK-971", { img: "images/tools/aek-971.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "5.45x39mm",
          "AUTO": "NO",
          "BURST": "YES",
          "BURST DELAY": "0.4s",
          "BURST AMOUNT": "10",
          "BURST VOLLEY": "2",
          "STRENGTH": "1.1x",
          "AIM TIME": "1",
          "SWITCH TIME": "0.07s",
          "RPM": "900",
          "ALERT RADIUS": "500",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "25",
          "MINIMUM SPREAD": "2.8",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.3/0.1s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "1.25"
        }, comment: "" }],
        ["SR-3M Vikhr", { img: "images/tools/sr-3m-vikhr.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x39mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.15x",
          "AIM TIME": "0.9",
          "SWITCH TIME": "0.09s",
          "RPM": "600",
          "ALERT RADIUS": "500",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "18",
          "MINIMUM SPREAD": "1.5",
          "SPREAD INCREMENT": "0.15",
          "SPREAD DECREASE": "0.3/0.1s",
          "EQUIP TIME": "0.85s",
          "WEIGHT": "0.75"
        }, comment: "" }],
        ["SIG Sauer MCX Virtus", { img: "images/tools/sig-sauer-mcx-virtus.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "5.56x45mm NATO | 7.62x39mm | .300 Blackout",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "0.85x",
          "AIM TIME": "1",
          "SWITCH TIME": "0.1s",
          "RPM": "750",
          "ALERT RADIUS": "600",
          "RELOAD MODIFIER": "1.5",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "25",
          "MINIMUM SPREAD": "3",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.1/0.2s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "1"
        }, comment: "" }],
        ["DP-28 Degtyaryov", { img: "images/tools/dp-28-degtyaryov.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "7.62x54mmR",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "0.75x",
          "AIM TIME": "1.5",
          "SWITCH TIME": "0.15s",
          "RPM": "550",
          "ALERT RADIUS": "550",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "40",
          "MINIMUM SPREAD": "3",
          "SPREAD INCREMENT": "0.25",
          "SPREAD DECREASE": "0.2/0.25s",
          "AIM SLOWDOWN": "-50%",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "1.25"
        }, comment: "" }],
        ["Dragunov SVD", { img: "images/tools/dragunov-svd.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "7.62x54mmR",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.1x",
          "AIM TIME": "1.5",
          "SWITCH TIME": "0.15s",
          "RPM": "275",
          "ALERT RADIUS": "600",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "16",
          "MINIMUM SPREAD": "0.75",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.3/0.1s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "1"
        }, comment: "The SVD Dragunov is a semi-auto, designated marksman rifle (DMR) chambered in 7.62x54mmR (rimfire). It comes with the standard 10rnd magazine. Although 20rnd magazines exist, they're either aftermarkets or from specialized variants. It's standard scope is the PSO-1 optical sight which mounts to the dovetail rail on the side of the SVD. The PSO-1 features a stadiametric rangefinder for hitting targets >100m.\n\nDespite its visual similarity to the AK platform, the SVD has a different internal design. It's internals are better suited to handle the 7.62x54mmR's increased power as the visual similiarities are only for standardizing manual of arms.\n\nA few of the modifications to be made for the SVD includes shorter short-stroke gas piston system instad of the AK's fixed piston, three locking lugs on the bolt from the AK's two, and a significantly longer receiver to accomodate the 7.62x54mmR cartridge. These all work to reduce recoil and give the SVD better handling." }],
        ["FN SCAR-H", { img: "images/tools/fn-scar-h.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "7.62x51mm NATO",
          "AUTO": "YES",
          "BURST": "YES",
          "BURST DELAY": "0.2s",
          "BURST AMOUNT": "3",
          "BURST VOLLEY": "5",
          "STRENGTH": "0.775x",
          "AIM TIME": "1.35",
          "SWITCH TIME": "0.14s",
          "RPM": "550",
          "ALERT RADIUS": "500",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "2.25",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.2/0.5s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "1"
        }, comment: "" }],
        ["AK103", { img: "images/tools/ak103.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "7.62x39mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.2x",
          "AIM TIME": "0.9",
          "SWITCH TIME": "0.09s",
          "RPM": "650",
          "ALERT RADIUS": "450",
          "RELOAD MODIFIER": "1.5",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "25",
          "MINIMUM SPREAD": "3.5",
          "SPREAD INCREMENT": "0.05",
          "SPREAD DECREASE": "0.05/0.1s",
          "EQUIP TIME": "1.5s",
          "WEIGHT": "1.25"
        }, comment: "" }],
        ["VSS Vintorez", { img: "images/tools/vss-vintorez.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "9x39mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "2.25x",
          "AIM TIME": "1.3",
          "SWITCH TIME": "0.13s",
          "RPM": "325",
          "ALERT RADIUS": "150",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "9",
          "MINIMUM SPREAD": "0.5",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.3/0.1s",
          "EQUIP TIME": "1.5s",
          "WEIGHT": "1.25"
        }, comment: "A favorite amongst scarfaced mercenaries operating in the East.\n\nUnlike it's sister weapon, the AS-VAL, the VSS Vintorez is a designated marksman or sniper rifle with a fixed wooden stock optimized for stealth and accuracy for special force units.\n\nThe VSS Vintorez shares alot of the same parts as the AS-VAL with approximately 70% of their components being interchangeable, including its specially designed dual-chamber integrated suppressor. The main difference in the two being the VSS typically features a side rail dovetail mount specifically designed for Eastern optics like the PSO-1." }],
        ["SIG MCX", { img: "images/tools/sig-mcx.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "5.56x45mm NATO | 7.62x39mm | .300 Blackout",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.1x",
          "AIM TIME": "1.25",
          "SWITCH TIME": "0.12s",
          "RPM": "775",
          "ALERT RADIUS": "600",
          "RELOAD MODIFIER": "3",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "25",
          "MINIMUM SPREAD": "3.25",
          "SPREAD INCREMENT": "0.05",
          "SPREAD DECREASE": "0.1/0.07s",
          "EQUIP TIME": "1.75s",
          "WEIGHT": "1.5"
        }, comment: "" }],
        ["H&K G36E", { img: "images/tools/handk-g36e.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "5.56x45mm NATO | .22lr",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.25x",
          "AIM TIME": "0.9",
          "SWITCH TIME": "0.09s",
          "RPM": "750",
          "ALERT RADIUS": "400",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "25",
          "MINIMUM SPREAD": "1.25",
          "SPREAD INCREMENT": "0.075",
          "SPREAD DECREASE": "0.1/0.1s",
          "EQUIP TIME": "1.5s",
          "WEIGHT": "1.25"
        }, comment: "The H&K G36E is a variant of the G36 5.56x45mm assault rifle. The E meaning \"export\" as \"E\" variant is an export version of the G36 rifle.\n\nA key difference between the G36E and G36 is the G36E's intergrated single-optic while the G36 has a integrated dual-optic." }],
        ["RPK", { img: "images/tools/rpk.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "7.62x39mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.4x",
          "AIM TIME": "1.25",
          "SWITCH TIME": "0.12s",
          "RPM": "700",
          "ALERT RADIUS": "450",
          "RELOAD MODIFIER": "1.25",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "30",
          "MINIMUM SPREAD": "3",
          "SPREAD INCREMENT": "0.075",
          "SPREAD DECREASE": "0.1/0.1s",
          "EQUIP TIME": "1.5s",
          "WEIGHT": "1.25"
        }, comment: "" }],
        ["Salient Arms GRY", { img: "images/tools/salient-arms-gry.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "5.56x45mm NATO | .300 Blackout",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.2x",
          "AIM TIME": "0.65",
          "SWITCH TIME": "0.07s",
          "RPM": "800",
          "ALERT RADIUS": "600",
          "RELOAD MODIFIER": "0.8",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "30",
          "MINIMUM SPREAD": "2",
          "SPREAD INCREMENT": "0.05",
          "SPREAD DECREASE": "0.1/0.07s",
          "EQUIP TIME": "1.5s",
          "WEIGHT": "1"
        }, comment: "Quite similar to the other AR15 platforms but more 'glorified' in a sense. Powerful, also very pretentious in its design.", textWiki: "SALIENT ARMS GRY" }]
        ],
        5: [
        ["PLATINUM-C.S.I.R.O DEVICE", { img: "images/tools/platinum-csiro-device.webp", hidden: true, special: true, stats: {
          "CALIBER TYPE": "5 KG BIO-SLUG",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1x",
          "AIM TIME": "2.8",
          "SWITCH TIME": "0.28s",
          "RPM": "200",
          "ALERT RADIUS": "700",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "1",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.5",
          "SPREAD DECREASE": "0.5/0.3s",
          "AIM SLOWDOWN": "-30.000000000000004%",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "7"
        }, comment: "" }],
        ["OTs-03 SVU", { img: "images/tools/ots-03-svu.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "7.62x54mmR",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.3x",
          "AIM TIME": "0.75",
          "SWITCH TIME": "0.08s",
          "RPM": "300",
          "ALERT RADIUS": "125",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "16",
          "MINIMUM SPREAD": "0.5",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.3/0.1s",
          "EQUIP TIME": "1s",
          "WEIGHT": "1.25"
        }, comment: "The OTs-03 SVU is a semi-auto, bullpup configuration of the SVD Dragunov rifle. It's standard magazine Capacity is 20 rounds, though it can use the SVD's 10 round magazine and vice versa. The SVU was initially developed to modernize the aging SVD, but designers realized the configuration of the SVD would have had to be completely changed, leading to the development of the SVU. It is mostly seen used amongst security and special force units.\n\nThe bullpup configuration involved moving forward the trigger group so that it's in front of the magazine well of the SVU, making it greatly shorter than the SVD. This layout improves ergonomics and gives better handling for close encounters. It's built in suppressor and special muzzle break reduces the sound of the gun fire greatly and reduces ~40% of the incoming recoil. It always comes standard with the PSO-1 scope." }],
        ["Deserttech MDR 7.62", { img: "images/tools/deserttech-mdr-7-62.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "7.62x51mm NATO",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "0.95x",
          "AIM TIME": "1",
          "SWITCH TIME": "0.1s",
          "RPM": "650",
          "ALERT RADIUS": "550",
          "RELOAD MODIFIER": "1.25",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "25",
          "MINIMUM SPREAD": "1.25",
          "SPREAD INCREMENT": "0.05",
          "SPREAD DECREASE": "0.1/0.07s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "1.25"
        }, comment: "Yup" }],
        ["BCM Jack Carbine", { img: "images/tools/bcm-jack-carbine.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "5.56x45mm NATO | 9x39mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.3x",
          "AIM TIME": "0.75",
          "SWITCH TIME": "0s",
          "RPM": "700",
          "ALERT RADIUS": "450",
          "RELOAD MODIFIER": "0.75",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "28",
          "MINIMUM SPREAD": "0.75",
          "SPREAD INCREMENT": "0.25",
          "SPREAD DECREASE": "0.1/0.07s",
          "EQUIP TIME": "0.4s",
          "WEIGHT": "1"
        }, comment: "This isn't any JACK CARBINE, It's special from other rifles for it's capability of firing incendiary rounds!" }],
        ["Barrett M82A1", { img: "images/tools/barrett-m82a1.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": ".50 BMG",
          "AUTO": "NO",
          "BURST": "NO",
          "STRENGTH": "0.85x",
          "AIM TIME": "1.35",
          "SWITCH TIME": "1s",
          "RPM": "35",
          "ALERT RADIUS": "650",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "2",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.5",
          "SPREAD DECREASE": "0.5/0.3s",
          "AIM SLOWDOWN": "-25%",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "1.5"
        }, comment: "" }],
        ["AK50", { img: "images/tools/ak50.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": ".50 BMG",
          "AUTO": "NO",
          "BURST": "NO",
          "STRENGTH": "1x",
          "AIM TIME": "1.5",
          "SWITCH TIME": "1.2s",
          "RPM": "50",
          "ALERT RADIUS": "700",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "2",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.5",
          "SPREAD DECREASE": "0.5/0.3s",
          "AIM SLOWDOWN": "-70%",
          "EQUIP TIME": "1.5s",
          "WEIGHT": "1.5"
        }, comment: "" }],
        ["Colt M4A1+", { img: "images/tools/colt-m4a1-plus.webp", picCredit: "wiki", stats: {
          "MODE": "Base",
          "CALIBER TYPE": "5.56x45mm NATO",
          "AUTO": "YES",
          "BURST": "YES",
          "BURST DELAY": "0.125s",
          "BURST AMOUNT": "5",
          "BURST VOLLEY": "8",
          "STRENGTH": "1.35x",
          "AIM TIME": "0.75",
          "SWITCH TIME": "0.08s",
          "RPM": "1100",
          "ALERT RADIUS": "300",
          "RELOAD MODIFIER": "0.75",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "30",
          "MINIMUM SPREAD": "0.5",
          "SPREAD INCREMENT": "0.15",
          "SPREAD DECREASE": "0.1/0.2s",
          "EQUIP TIME": "1s",
          "WEIGHT": "1.25"
        }, modes: [{"MODE": "Underslung", "CALIBER TYPE": "12/70", "AUTO": "YES", "BURST": "NO", "STRENGTH": "1x", "AIM TIME": "0.4", "SWITCH TIME": "0.04s", "RPM": "200", "ALERT RADIUS": "400", "RELOAD MODIFIER": "1", "WEAPON TYPE": "Manually-loaded", "MAX SPREAD": "7.25", "MINIMUM SPREAD": "0", "SPREAD INCREMENT": "0", "SPREAD DECREASE": "0.15/0.1s", "EQUIP TIME": "1s"}], comment: "" }],
        ["Colt M4A1 RIS M203", { img: "images/tools/colt-m4a1-ris-m203.webp", picCredit: "wiki", stats: {
          "MODE": "Base",
          "CALIBER TYPE": "5.56x45mm NATO",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.35x",
          "AIM TIME": "0.75",
          "SWITCH TIME": "0.08s",
          "RPM": "750",
          "ALERT RADIUS": "350",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "10",
          "MINIMUM SPREAD": "0.5",
          "SPREAD INCREMENT": "0.3",
          "SPREAD DECREASE": "0.1/0.2s",
          "EQUIP TIME": "1.5s",
          "WEIGHT": "1"
        }, modes: [{"MODE": "Underslung", "CALIBER TYPE": "40x46mm", "AUTO": "NO", "BURST": "NO", "STRENGTH": "0.8x", "AIM TIME": "1", "SWITCH TIME": "1.2s", "RPM": "50", "ALERT RADIUS": "100", "RELOAD MODIFIER": "1", "WEAPON TYPE": "Manually-loaded", "MAX SPREAD": "3", "MINIMUM SPREAD": "0", "SPREAD INCREMENT": "0", "SPREAD DECREASE": "0.15/0.1s", "EQUIP TIME": "1.5s"}], comment: "Adopted by over 60 countries worldwide, and has been described as \"one of the defining firearms of the 21st century\". Hearing the word \"assault rifle\", a lot of people think of the M4A1 Carbine.\n\nThe M4A1 is a gas operated, select-fire carbine that is chambered to fire the 5.56x45 mm NATO cartridge. Also sometimes mistaken for an AR-15, in which its definitely is also mistaken for Assault Rifle, it's actually ArmyLife\n\nBeing a shortened, carbine version of the M16 platform, the M4A1 has been used for close quarters operations where the M16 would be too long and bulky to use effectively. It has been a compact, light, customizable, and accurate weapon. Like other firearms, failure to properly maintain the M4 can result in malfunctions. Funnily enough, 94% of military members found the M4 more efficient." }],
        ["DVL-10", { img: "images/tools/dvl-10.webp", stats: {
          "CALIBER TYPE": "7.62x51mm NATO",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "3x",
          "AIM TIME": "1.4",
          "SWITCH TIME": "0.14s",
          "RPM": "85",
          "ALERT RADIUS": "100",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "20",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.25",
          "SPREAD DECREASE": "0.25/0.1s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "1.5"
        }, comment: "" }],
        ["ASh-12.7", { img: "images/tools/ash-12-7.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "12.7x55mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "0.8x",
          "AIM TIME": "1.3",
          "SWITCH TIME": "0.13s",
          "RPM": "500",
          "ALERT RADIUS": "650",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "15",
          "MINIMUM SPREAD": "6",
          "SPREAD INCREMENT": "0.5",
          "SPREAD DECREASE": "0.1/0.2s",
          "EQUIP TIME": "1.5s",
          "WEIGHT": "1.25"
        }, comment: "" }],
        ["Dragunov SVD-M", { img: "images/tools/dragunov-svd-m.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "7.62x54mmR",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.4x",
          "AIM TIME": "1",
          "SWITCH TIME": "0.1s",
          "RPM": "230",
          "ALERT RADIUS": "600",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "16",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.3/0.1s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "1"
        }, comment: "A more modernized variant of the SVD Dragunov that entered service just last year.\nIt is a direct upgrade from the SVD, with a number of replacements such as black polymer replacing the wooden furniture, a thicker barrel to improve rigidity and increase accuracy at the cost of weight, a folding skeletonized stock for easier carry, and replacing the dovetail mount with a picatinny rail to field a wider range of optics. Alongside it's picatinny rail, it uses a 1P88-4 scope to replace the SVD's standard PSO-01 scope for the dovetail mount.", textWiki: "DRAGUNOV SVD-M" }],
        ["AK74M", { img: "images/tools/ak74m.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "5.45x39mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.3x",
          "AIM TIME": "0.75",
          "SWITCH TIME": "0.08s",
          "RPM": "750",
          "ALERT RADIUS": "550",
          "RELOAD MODIFIER": "0.75",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "25",
          "MINIMUM SPREAD": "2.3",
          "SPREAD INCREMENT": "0.075",
          "SPREAD DECREASE": "0.3/0.1s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "1.25"
        }, comment: "Adopted by over 60 countries worldwide, and has been described as \"one of the defining firearms of the 21st century\". Hearing the word \"assault rifle\", a lot of people think of the M4A1 Carbine.\nThe M4A1 Carbine is a gas operated, select-fire carbine that is chambered to fire 5.56x45 mm NATO cartridge. Also sometimes mistaken for an AR-15, in which it's definitely is also mistaken for Assault Rifle, it's actually ArmyLife\nBeing a shortened, carbine version of the M16 platform, the M4A1 has been used for close quarters operations where the M16 would be too long and bulky to use effectively. It has been a compact, light, customizable, and accurate weapon. Like other firearms, failure to properly maintain the M4 can result in malfunctions. Funnily enough, 94% of military members found the M4 more efficient.", textWiki: "AK74M" }],
        ["SIG MCX-SPEAR", { hidden: true, img: "images/tools/sig-mcx-spear.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "6.8x51mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1x",
          "AIM TIME": "1.5",
          "SWITCH TIME": "0.15s",
          "RPM": "125",
          "ALERT RADIUS": "750",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "3",
          "MINIMUM SPREAD": "0.25",
          "SPREAD INCREMENT": "0.5",
          "SPREAD DECREASE": "0.25/0.1s",
          "EQUIP TIME": "1.5s",
          "WEIGHT": "1.25"
        }, comment: "" }],
        ["H&K HK416A5", { img: "images/tools/handk-hk416a5.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "5.45x39mm | 5.56x45mm NATO | .300 Blackout",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.15x",
          "AIM TIME": "0.65",
          "SWITCH TIME": "0.07s",
          "RPM": "829.5",
          "ALERT RADIUS": "200",
          "RELOAD MODIFIER": "0.75",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "4",
          "MINIMUM SPREAD": "1",
          "SPREAD INCREMENT": "0.15",
          "SPREAD DECREASE": "0.1/0.2s",
          "EQUIP TIME": "0.65s",
          "WEIGHT": "1.25"
        }, comment: "--" }],
        ["RPK-74M", { img: "images/tools/rpk-74m.webp", stats: {
          "CALIBER TYPE": "5.45x39mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.6x",
          "AIM TIME": "1",
          "SWITCH TIME": "0.1s",
          "RPM": "650",
          "ALERT RADIUS": "600",
          "RELOAD MODIFIER": "1.4",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "30",
          "MINIMUM SPREAD": "3",
          "SPREAD INCREMENT": "0.075",
          "SPREAD DECREASE": "0.1/0.1s",
          "EQUIP TIME": "1.5s",
          "WEIGHT": "1.5"
        }, comment: "" }]
        ]
      }
    },
    {
      name: "MACHINE GUNS",
      tiers: {
        4: [
        ["H&K MG4", { img: "images/tools/handk-mg4.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "5.56x45mm NATO",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.1x",
          "AIM TIME": "0.75",
          "SWITCH TIME": "0.08s",
          "RPM": "775",
          "ALERT RADIUS": "500",
          "RELOAD MODIFIER": "1.3",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "40",
          "MINIMUM SPREAD": "1",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.2/0.25s",
          "AIM SLOWDOWN": "-40%",
          "EQUIP TIME": "1.5s",
          "WEIGHT": "1.25"
        }, comment: "" }],
        ["IWI Negev", { img: "images/tools/iwi-negev.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "5.56x45mm NATO",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.1x",
          "AIM TIME": "1.5",
          "SWITCH TIME": "0.15s",
          "RPM": "1100",
          "ALERT RADIUS": "650",
          "RELOAD MODIFIER": "1.5",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "45",
          "MINIMUM SPREAD": "3.8",
          "SPREAD INCREMENT": "0.15",
          "SPREAD DECREASE": "0.2/0.25s",
          "AIM SLOWDOWN": "-35%",
          "EQUIP TIME": "2s",
          "WEIGHT": "1.25"
        }, comment: "" }]
        ],
        5: [
        ["Military M249 SAW", { img: "images/tools/military-m249-saw.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "5.56x45mm NATO",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.5x",
          "AIM TIME": "1",
          "SWITCH TIME": "0.1s",
          "RPM": "900",
          "ALERT RADIUS": "200",
          "RELOAD MODIFIER": "1.15",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "55",
          "MINIMUM SPREAD": "0.1",
          "SPREAD INCREMENT": "0.25",
          "SPREAD DECREASE": "0.2/0.25s",
          "AIM SLOWDOWN": "-9.999999999999998%",
          "EQUIP TIME": "2.5s",
          "WEIGHT": "1.25"
        }, comment: "" }],
        ["PKM", { img: "images/tools/pkm.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "7.62x54mmR",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "0.9x",
          "AIM TIME": "1.5",
          "SWITCH TIME": "0.15s",
          "RPM": "700",
          "ALERT RADIUS": "550",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "12.5",
          "MINIMUM SPREAD": "2.5",
          "SPREAD INCREMENT": "0.15",
          "SPREAD DECREASE": "0.2/0.25s",
          "AIM SLOWDOWN": "-25%",
          "EQUIP TIME": "1.5s",
          "WEIGHT": "1.25"
        }, comment: "" }]
        ]
      }
    },
    {
      name: "SHOTGUNS",
      tiers: {
        1: [
        ["Duplet", { img: "images/tools/duplet.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "12/70",
          "AUTO": "YES",
          "BURST": "YES",
          "BURST DELAY": "1s",
          "BURST AMOUNT": "2",
          "BURST VOLLEY": "1",
          "STRENGTH": "1x",
          "AIM TIME": "0.9",
          "SWITCH TIME": "0.4s",
          "RPM": "900",
          "ALERT RADIUS": "575",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "8",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.15/0.05s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "1.25"
        }, comment: "" }],
        ["Colt 1883 Sawn Off", { img: "images/tools/colt-1883-sawn-off.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "12/70",
          "AUTO": "NO",
          "BURST": "NO",
          "STRENGTH": "1x",
          "AIM TIME": "0.5",
          "SWITCH TIME": "0.5s",
          "RPM": "350",
          "ALERT RADIUS": "500",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "10",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.15/0.05s",
          "EQUIP TIME": "0.5s",
          "WEIGHT": "0.5"
        }, comment: "The most powerful shotgun in the game! No really, depends on how you see it, delivers a quick and easy blow within a pull of a trigger.. No aim time required! Just plain 12 gauge straight into your face!" }],
        ["Remington 870 \"Frankenstein\"", { img: "images/tools/remington-870-frankenstein.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "12/70",
          "AUTO": "NO",
          "BURST": "NO",
          "STRENGTH": "1.25x",
          "AIM TIME": "1.25",
          "SWITCH TIME": "0.6s",
          "RPM": "100",
          "ALERT RADIUS": "800",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "6.5",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.15/0.05s",
          "EQUIP TIME": "1.5s",
          "WEIGHT": "1"
        }, comment: "" }],
        ["Remington 870, Sawed Off", { img: "images/tools/remington-870-sawed-off.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "12/70",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "0.8x",
          "AIM TIME": "0.75",
          "SWITCH TIME": "0.5s",
          "RPM": "125",
          "ALERT RADIUS": "450",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "10",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.15/0.05s",
          "EQUIP TIME": "0.75s",
          "WEIGHT": "0.75"
        }, comment: "A hefty light-weight shotgun that also isn't as light as a sawn off but it's still lighter compared to most shotguns just with a bigger magazine tube for your disposal." }]
        ],
        2: [
        ["Double Barrel Shotgun", { img: "images/tools/double-barrel-shotgun.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "12/70",
          "AUTO": "NO",
          "BURST": "NO",
          "STRENGTH": "1.3x",
          "AIM TIME": "1.1",
          "SWITCH TIME": "0.4s",
          "RPM": "350",
          "ALERT RADIUS": "500",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "6",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.15/0.05s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "1.25"
        }, comment: "Terrifying, be thankful it isn't possible to fire both barrels at the same time, as if the sawn off version of this weapon wasn't terrifying enough, you can get the full length double barrel that does nearly twice the damage." }],
        ["Benelli Nova", { img: "images/tools/benelli-nova.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "12/70",
          "AUTO": "NO",
          "BURST": "NO",
          "STRENGTH": "0.9x",
          "AIM TIME": "0.85",
          "SWITCH TIME": "0.6s",
          "RPM": "100",
          "ALERT RADIUS": "450",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "4.25",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.15/0.05s",
          "EQUIP TIME": "1s",
          "WEIGHT": "1"
        }, comment: "" }],
        ["Serbu Super Shorty", { img: "images/tools/serbu-super-shorty.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "12/70",
          "AUTO": "NO",
          "BURST": "NO",
          "STRENGTH": "0.8x",
          "AIM TIME": "0.5",
          "SWITCH TIME": "0.5s",
          "RPM": "50",
          "ALERT RADIUS": "400",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "5",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.15/0.05s",
          "EQUIP TIME": "0.25s",
          "WEIGHT": "0.75"
        }, comment: "Kind of like the sawn off except you have an extra round, and is also slightly heavier. Incase two rounds wasn't enough, still works relatively well as a panic weapon." }],
        ["Mossberg 590 Shockwave", { img: "images/tools/mossberg-590-shockwave.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": ".410",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "0.9x",
          "AIM TIME": "0.9",
          "SWITCH TIME": "0.5s",
          "RPM": "100",
          "ALERT RADIUS": "450",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "8.75",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.15/0.05s",
          "EQUIP TIME": "0.75s",
          "WEIGHT": "0.75"
        }, comment: "" }],
        ["SCATTERFIRE-CANNON", { img: "images/tools/scatterfire-cannon.webp", hidden: true, special: true, stats: {
          "CALIBER TYPE": "12/70",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.2x",
          "AIM TIME": "1.25",
          "SWITCH TIME": "0.12s",
          "RPM": "100",
          "ALERT RADIUS": "350",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "7",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.15/0.05s",
          "EQUIP TIME": "0.75s",
          "WEIGHT": "1"
        }, comment: "An armcannon noticeably worn by large brutes that wander the Maw, the gun itself is quite cool in its appearance.. but not very practical, as searing heat can be felt from prolonged use of the gun. It is unknown as to what kind of material were used to craft this weapon, however it seems to actually be softer and more flexible than it looks..as if it was made out of flesh..?" }],
        ["Citori 725", { img: "images/tools/citori-725.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "12/70",
          "AUTO": "NO",
          "BURST": "NO",
          "STRENGTH": "1.5x",
          "AIM TIME": "1.5",
          "SWITCH TIME": "0.5s",
          "RPM": "200",
          "ALERT RADIUS": "600",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "4",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.15/0.05s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "1.5"
        }, comment: "Shotgun that is often competed with the Double Barrel Shotgun. Numerous of heavy debates regarding on which weapon is objectively better. However, it is true that the CITORI .725 performance wise is much better than the double barrel. But in terms of weight, Double Barrel wins.\n\nAlso a weapon often used by the \"Marigolds\", one of the largest organization of \"independent\" scavengers, they hunt with 12 gauge 5.25mm, while reserving the more special rounds for larger foes.\n\nUnlike the rich folks with more expensive shotguns, they have a scarce amount of slugs thus armour is their largest weakness." }],
        ["Henry .410 Axe", { img: "images/tools/henry-410-axe.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": ".410",
          "AUTO": "NO",
          "BURST": "NO",
          "STRENGTH": "0.8x",
          "AIM TIME": "0.6",
          "SWITCH TIME": "0.6s",
          "RPM": "200",
          "ALERT RADIUS": "350",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "9",
          "MINIMUM SPREAD": "9",
          "SPREAD INCREMENT": "0",
          "SPREAD DECREASE": "0/0.1s",
          "EQUIP TIME": "0.25s",
          "WEIGHT": "0.75"
        }, comment: "" }]
        ],
        3: [
        ["Baikal MP-133", { img: "images/tools/baikal-mp-133.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "12/70",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "0.9x",
          "AIM TIME": "0.8",
          "SWITCH TIME": "0.6s",
          "RPM": "80",
          "ALERT RADIUS": "400",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "6.6",
          "MINIMUM SPREAD": "6.6",
          "SPREAD INCREMENT": "0",
          "SPREAD DECREASE": "0/0s",
          "EQUIP TIME": "0.35s",
          "WEIGHT": "0.5"
        }, comment: "This shotgun is special, because of how light it is compared to other shotguns despite having around the same length as them, it's actually about as light as a SUPER SERBU SHOTTY. I guess that flashlight is what makes it pretty light huh?" }],
        ["Remington 11-87", { img: "images/tools/remington-11-87.webp", stats: {
          "CALIBER TYPE": "12/70",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "0.9x",
          "AIM TIME": "0.8",
          "SWITCH TIME": "0.4s",
          "RPM": "100",
          "ALERT RADIUS": "100",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "6",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.15/0.05s",
          "EQUIP TIME": "0.65s",
          "WEIGHT": "1.25"
        }, comment: "" }],
        ["MAG-7", { img: "images/tools/mag-7.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "12/70",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1x",
          "AIM TIME": "0.75",
          "SWITCH TIME": "0.6s",
          "RPM": "100",
          "ALERT RADIUS": "500",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "5.5",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.15/0.05s",
          "EQUIP TIME": "1s",
          "WEIGHT": "0.75"
        }, comment: "" }],
        ["Remington 870", { img: "images/tools/remington-870.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "12/70",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.1x",
          "AIM TIME": "0.9",
          "SWITCH TIME": "0.6s",
          "RPM": "60",
          "ALERT RADIUS": "400",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "7.5",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.15/0.05s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "1.25"
        }, comment: "" }],
        ["MTs-255", { img: "images/tools/mts-255.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": ".410",
          "AUTO": "NO",
          "BURST": "NO",
          "STRENGTH": "1.45x",
          "AIM TIME": "1",
          "SWITCH TIME": "0.7s",
          "RPM": "100",
          "ALERT RADIUS": "500",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "5",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.15/0.05s",
          "EQUIP TIME": "1.15s",
          "WEIGHT": "1"
        }, comment: "" }],
        ["Saiga-12", { img: "images/tools/saiga-12.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "12/70",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1x",
          "AIM TIME": "1",
          "SWITCH TIME": "0.1s",
          "RPM": "125",
          "ALERT RADIUS": "600",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "8.25",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.15/0.05s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "1"
        }, comment: "Kind of like a shotgun, except it has a magazine instead of a magazine tube. The spread is one to be questioned but, having multiple magazines does marginally help you in tougher situations.\n\nWhen T$ still mattered in value, these things weren't favourited at all as their performance did not make up for it's magazine support. Especially considering it costed more to supply it than the performance it gave.\n\nOvertime the weapon began to see the broad daylight. Glad to see it on board! Not available in most regions though." }]
        ],
        4: [
        ["Franchi SPAS-12", { img: "images/tools/franchi-spas-12.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "12/70",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.25x",
          "AIM TIME": "1.15",
          "SWITCH TIME": "0.6s",
          "RPM": "110",
          "ALERT RADIUS": "550",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "8",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.15/0.05s",
          "EQUIP TIME": "1.5s",
          "WEIGHT": "1.5"
        }, comment: "" }],
        ["Benelli M4", { img: "images/tools/benelli-m4.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "12/70",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "0.9x",
          "AIM TIME": "1.25",
          "SWITCH TIME": "0.12s",
          "RPM": "185",
          "ALERT RADIUS": "450",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "6.5",
          "MINIMUM SPREAD": "6",
          "SPREAD INCREMENT": "0",
          "SPREAD DECREASE": "0/0s",
          "ATTACK SLOWDOWN": "-30.000000000000004%",
          "EQUIP TIME": "1s",
          "WEIGHT": "1"
        }, comment: "" }],
        ["Vepr-410", { img: "images/tools/vepr-410.webp", stats: {
          "CALIBER TYPE": ".410",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "0.75x",
          "AIM TIME": "1.2",
          "SWITCH TIME": "0.12s",
          "RPM": "160",
          "ALERT RADIUS": "600",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "7.5",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.15/0.05s",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "1"
        }, comment: "" }],
        ["Keltec KSG-12", { img: "images/tools/keltec-ksg-12.webp", picCredit: "wiki", stats: {
          "MODE": "Base",
          "CALIBER TYPE": "12/70",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.15x",
          "AIM TIME": "0.85",
          "SWITCH TIME": "0.6s",
          "RPM": "100",
          "ALERT RADIUS": "600",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "7",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.15/0.05s",
          "EQUIP TIME": "1s",
          "WEIGHT": "1.5"
        }, modes: [{"MODE": "Base", "CALIBER TYPE": "12/70", "AUTO": "YES", "BURST": "NO", "STRENGTH": "1.15x", "AIM TIME": "0.85", "SWITCH TIME": "0.6s", "RPM": "100", "ALERT RADIUS": "600", "RELOAD MODIFIER": "1", "WEAPON TYPE": "Manually-loaded", "MAX SPREAD": "7", "MINIMUM SPREAD": "0", "SPREAD INCREMENT": "0.1", "SPREAD DECREASE": "0.15/0.05s", "EQUIP TIME": "1s"}], comment: "" }]
        ],
        5: [
        ["Military AA12", { img: "images/tools/military-aa12.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "12/70",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.1x",
          "AIM TIME": "1.5",
          "SWITCH TIME": "0.15s",
          "RPM": "500",
          "ALERT RADIUS": "600",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "8.25",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.15/0.05s",
          "EQUIP TIME": "1.75s",
          "WEIGHT": "2"
        }, comment: "" }],
        ["SRM-1216", { img: "images/tools/srm-1216.webp", stats: {
          "MODE": "Base",
          "CALIBER TYPE": "12/70",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.2x",
          "AIM TIME": "0.75",
          "SWITCH TIME": "0.08s",
          "RPM": "200",
          "ALERT RADIUS": "500",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "7",
          "MINIMUM SPREAD": "7",
          "SPREAD INCREMENT": "0",
          "SPREAD DECREASE": "0/0s",
          "EQUIP TIME": "1s",
          "WEIGHT": "0.75"
        }, modes: [{"MODE": "Base", "CALIBER TYPE": "12/70", "AUTO": "YES", "BURST": "NO", "STRENGTH": "1.2x", "AIM TIME": "0.75", "SWITCH TIME": "0.08s", "RPM": "200", "ALERT RADIUS": "500", "RELOAD MODIFIER": "1", "WEAPON TYPE": "Magazine-fed", "MAX SPREAD": "7", "MINIMUM SPREAD": "7", "SPREAD INCREMENT": "0", "SPREAD DECREASE": "0/0s", "EQUIP TIME": "1s"}], comment: "" }],
        ["Military Striker-12", { img: "images/tools/military-striker-12.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "12/70",
          "AUTO": "YES",
          "BURST": "YES",
          "BURST DELAY": "0.125s",
          "BURST AMOUNT": "3",
          "BURST VOLLEY": "2",
          "STRENGTH": "0.9x",
          "AIM TIME": "0.7",
          "SWITCH TIME": "0.07s",
          "RPM": "700",
          "ALERT RADIUS": "600",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "6.5",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.15/0.05s",
          "EQUIP TIME": "0.5s",
          "WEIGHT": "1"
        }, comment: "The STRIKER-12 is a 12 gauge, 12 round revolver-type shotgun known for its unique, rotating fixed drum magazine powered by a clockwork spring that has to be manually winded by the shooter. It has a double-action trigger that both releases the firing pin and releasing the tension from the spring to rotate.\n\nThe STRIKER-12's biggest, obvious flaw, is it's long and drawn out reloading process. requiring the user to insert a new round while manually winding the mechanism to load the next round in.\n\nStill, the STRIKER-12's high capacity magazine, rapid fire capability from its drum-fed revolver action, and it's manageable recoil compared to other 12 gauge shotguns earns it the \"striker\" in STRIKER-12.\n [EPIC]," }]
        ]
      }
    },
    {
      name: "HEAVY PISTOL",
      tiers: {
        1: [
        ["Taurus 605", { img: "images/tools/taurus-605.webp", stats: {
          "CALIBER TYPE": ".357",
          "AUTO": "NO",
          "BURST": "NO",
          "STRENGTH": "0.9x",
          "AIM TIME": "0.6",
          "SWITCH TIME": "0.4s",
          "RPM": "300",
          "ALERT RADIUS": "400",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "12",
          "MINIMUM SPREAD": "6",
          "SPREAD INCREMENT": "0.4",
          "SPREAD DECREASE": "0.2/0.25s",
          "EQUIP TIME": "0.75s",
          "WEIGHT": "0.5"
        }, comment: "The Taurus 605 is a compact, 5 shot double-action/single-action \"snubnosed\" revolver chambered for both .357 Magnum and .40 S&W. It's a popular entry-level, being common amongst beginners and budget shooters due to its affordability and simple operation. It's double-action is on the heavier side, often exceeding 5kg of force. While this makes it safer by preventing accidental discharge, it requires significant hand strength. And because it's a small, lightweight concealed-carry firing full-size revolver sounds, it can sometimes have snappy recoil, leading to longer follow-through shots." }]
        ],
        2: [
        ["MP-412 Rex", { img: "images/tools/mp-412-rex.webp", stats: {
          "CALIBER TYPE": ".357",
          "AUTO": "NO",
          "BURST": "NO",
          "STRENGTH": "1x",
          "AIM TIME": "1",
          "SWITCH TIME": "0.5s",
          "RPM": "150",
          "ALERT RADIUS": "500",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "5",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.25",
          "SPREAD DECREASE": "0.2/0.15s",
          "EQUIP TIME": "1s",
          "WEIGHT": "0.75"
        }, comment: "One of the few revolver models that exists in this district, it's not a popular weapon choice but it does get the job done as a heavy pistol. So there's that." }],
        ["M&P R8", { img: "images/tools/mandp-r8.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": ".357",
          "AUTO": "NO",
          "BURST": "NO",
          "STRENGTH": "1.4x",
          "AIM TIME": "1.5",
          "SWITCH TIME": "1s",
          "RPM": "150",
          "ALERT RADIUS": "500",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "5",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.5",
          "SPREAD DECREASE": "0.2/0.15s",
          "EQUIP TIME": "0.75s",
          "WEIGHT": "0.75"
        }, comment: "" }],
        ["Mosin-Nagant \"Obrez\"", { img: "images/tools/mosin-nagant-obrez.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "7.62x54mmR",
          "AUTO": "NO",
          "BURST": "NO",
          "STRENGTH": "1x",
          "AIM TIME": "0.5",
          "SWITCH TIME": "0.48s",
          "RPM": "125",
          "ALERT RADIUS": "400",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "6",
          "MINIMUM SPREAD": "3.5",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.1/0.5s",
          "EQUIP TIME": "0.5s",
          "WEIGHT": "0.5"
        }, comment: "The Obrez is a sawed-off, makeshift handgun made from a full-sized Mosin Nagant rifle. The Mosin's barrel and wooden stock were hacked off, leaving only a snubby barrel and crude pistol grip.\n\nIt's design was improvised by soldiers, criminals, and anyone alike. Back then when handguns were scarce and reserved for military officers, soldiers and criminals would often saw off surplus Mosin Nagants for a concealable, close quarter weapon.\n\nA major drawback from this modification was the weapon's horrible ballistics. The Obrez's 7.62x54mmR round loses a significant amount of bullet velocity upon exiting the barrel, suffering from poor accuracy, unmanageable recoil, and a massive fireball from the residue gunpowder prematurely igniting in the barrel." }],
        ["Chiappa Rhino 50DS", { img: "images/tools/chiappa-rhino-50ds.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": ".40 S&W | .357 | 9x19mm",
          "AUTO": "NO",
          "BURST": "NO",
          "STRENGTH": "1.3x",
          "AIM TIME": "1.2",
          "SWITCH TIME": "0.7s",
          "RPM": "80",
          "ALERT RADIUS": "500",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "13",
          "MINIMUM SPREAD": "1",
          "SPREAD INCREMENT": "0.5",
          "SPREAD DECREASE": "0.2/0.2s",
          "EQUIP TIME": "0.75s",
          "WEIGHT": "0.75"
        }, comment: "" }]
        ],
        3: [
        [".44 Magnum", { img: "images/tools/44-magnum.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": ".44",
          "AUTO": "NO",
          "BURST": "NO",
          "STRENGTH": "1.45x",
          "AIM TIME": "1",
          "SWITCH TIME": "0.5s",
          "RPM": "130",
          "ALERT RADIUS": "500",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "5",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.5",
          "SPREAD DECREASE": "0.2/0.15s",
          "EQUIP TIME": "1s",
          "WEIGHT": "1"
        }, comment: "One of the few revolver models that exists in this district, it's not a popular weapon choice but it does get the job done as a heavy pistol. So there's that." }],
        [".44 Auto Mag Pistol", { img: "images/tools/44-auto-mag-pistol.webp", stats: {
          "CALIBER TYPE": ".44 AMP",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1x",
          "AIM TIME": "1",
          "SWITCH TIME": "0.1s",
          "RPM": "250",
          "ALERT RADIUS": "400",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "5",
          "MINIMUM SPREAD": "0.25",
          "SPREAD INCREMENT": "0.125",
          "SPREAD DECREASE": "0.5/0.05s",
          "EQUIP TIME": "1s",
          "WEIGHT": "0.5"
        }, comment: "\"This is the .44 magnum \"Auto Mag\", and it holds a 300 grain cartridge and if properly used it can remove the fingerprints, assuming it doesn't jam.\"\n\nThe Auto Mag Pistol (AMP) started out as a rough, unreliable, experimental prototype and was improved to be more reliable and profitable. Though, even with a correct finished design, the questionable reliability, expensive manufacturing processes and materials all made the cost of producing each pistol expensive, resulting in the bankruptcy of the original Auto Mag Corporation.\n\nNow, it's sought after more of a collector's item by collectors and firearm enthusiasts than actually being used, except for by a famous, dirty police inspector." }],
        ["HPD 2016 Special", { img: "images/tools/hpd-2016-special.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "5.56x45mm NATO",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "2x",
          "AIM TIME": "0.9",
          "SWITCH TIME": "0.09s",
          "RPM": "800",
          "ALERT RADIUS": "500",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "5",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.25",
          "SPREAD DECREASE": "0.2/0.15s",
          "EQUIP TIME": "1s",
          "WEIGHT": "0.75"
        }, comment: "" }],
        ["Mare's Leg", { img: "images/tools/mare-s-leg.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": ".44 | .357",
          "AUTO": "NO",
          "BURST": "NO",
          "STRENGTH": "1.25x",
          "AIM TIME": "1.35",
          "SWITCH TIME": "0.8s",
          "RPM": "275",
          "ALERT RADIUS": "500",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "3.5",
          "MINIMUM SPREAD": "3.5",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.1/0.5s",
          "EQUIP TIME": "1s",
          "WEIGHT": "1.25"
        }, comment: "" }],
        ["Deagle Mark XIX .357", { img: "images/tools/deagle-mark-xix-357.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": ".357",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.05x",
          "AIM TIME": "1.1",
          "SWITCH TIME": "0.11s",
          "RPM": "250",
          "ALERT RADIUS": "350",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "16",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.75",
          "SPREAD DECREASE": "0.05/0.1s",
          "EQUIP TIME": "1s",
          "WEIGHT": "0.5"
        }, comment: "" }],
        ["Deagle .50 AE", { img: "images/tools/deagle-50-ae.webp", stats: {
          "CALIBER TYPE": ".50AE",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1x",
          "AIM TIME": "1.3",
          "SWITCH TIME": "0.13s",
          "RPM": "225",
          "ALERT RADIUS": "500",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "15",
          "MINIMUM SPREAD": "0.25",
          "SPREAD INCREMENT": "0.9",
          "SPREAD DECREASE": "0.05/0.1s",
          "EQUIP TIME": "1s",
          "WEIGHT": "0.75"
        }, comment: "Having more screentime in action films and videogames than actual combat usage, this handgun is more \"hollywood star\" than gun.\n\nThe Desert Eagle/\"Deagle\" is a gas-operated, single action, semi-auto fire handgun chambered in the massive .50 Action Express - one of the most powerful pistol cartridges.\n\nInterestingly, the Deagle uses a gas-operated ejection, rotating bolt system usually found in rifles, as opposed to the short-recoil or blowback designs found in most handguns. The advantage of this design is that it allows the use of larger, more powerful cartridges, allowing the Deagle to compete in a field previously dominated by large-calibre revolvers.\n\nDownsides to this gas-operated mechanism is the large size of the Deagle. It's heavy and has an excessive amount of recoil, too impractical for actual combat usage." }],
        ["Deagle .44", { img: "images/tools/deagle-44.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": ".44",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1x",
          "AIM TIME": "1.3",
          "SWITCH TIME": "0.13s",
          "RPM": "275",
          "ALERT RADIUS": "400",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "14",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "1",
          "SPREAD DECREASE": "0.05/0.1s",
          "EQUIP TIME": "1s",
          "WEIGHT": "0.75"
        }, comment: "" }],
        ["SCR 5.56 Raider", { img: "images/tools/scr-5-56-raider.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "5.56x45mm NATO | .300 Blackout",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.1x",
          "AIM TIME": "0.6",
          "SWITCH TIME": "0.06s",
          "RPM": "350",
          "ALERT RADIUS": "500",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "25",
          "MINIMUM SPREAD": "3",
          "SPREAD INCREMENT": "0.05",
          "SPREAD DECREASE": "0.1/0.2s",
          "EQUIP TIME": "0.5s",
          "WEIGHT": "0.5"
        }, comment: "Did you want an M4A1 that's really ugly and really stupid? Imagine an M4 but with the worst stock imaginable, uncomfortable ergonomics. Some guy commissioned Grim's Guns to manufacture an M4 with the ergonomics like a ZIP, and the firing power of a kevin. But give it the body of an AR. So now we have this piece of junk.", textWiki: "SCR 5.56 RAIDER" }]
        ],
        4: [
        ["Mateba Autorevolver", { img: "images/tools/mateba-autorevolver.webp", stats: {
          "CALIBER TYPE": ".44 | .357",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.1x",
          "AIM TIME": "1",
          "SWITCH TIME": "0.13s",
          "RPM": "200",
          "ALERT RADIUS": "500",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "10",
          "MINIMUM SPREAD": "1",
          "SPREAD INCREMENT": "0.5",
          "SPREAD DECREASE": "0.2/0.2s",
          "EQUIP TIME": "0.75s",
          "WEIGHT": "0.75"
        }, comment: "" }],
        ["AMT Automag V", { img: "images/tools/amt-automag-v.webp", stats: {
          "CALIBER TYPE": ".50AE",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.35x",
          "AIM TIME": "0.85",
          "SWITCH TIME": "0.09s",
          "RPM": "250",
          "ALERT RADIUS": "525",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Magazine-fed",
          "MAX SPREAD": "7",
          "MINIMUM SPREAD": "0.25",
          "SPREAD INCREMENT": "0.25",
          "SPREAD DECREASE": "0.25/0.05s",
          "EQUIP TIME": "1s",
          "WEIGHT": "0.5"
        }, comment: "The AMT AUTOMAG V is a large, high calibre semi-automatic pistol made by the same creator as the .44 Auto Mag Pistol. It is chambered in .50 Action Express and features a 6.5 inch barrel and only a 5-round mag capacity\n\nThe AUTOMAG V was meant to compete with hand cannons like the Desert Eagle, being significantly lighter than the Desert Eagle. The AUTOMAG V has a smaller grip making it easier to handle but often has snappier, more violent recoil making sight recovery harder." }],
        ["Taurus Judge", { img: "images/tools/taurus-judge.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": ".410",
          "AUTO": "NO",
          "BURST": "NO",
          "STRENGTH": "1.6x",
          "AIM TIME": "0.4",
          "SWITCH TIME": "0.25s",
          "RPM": "125",
          "ALERT RADIUS": "550",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "6.5",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.15/0.05s",
          "EQUIP TIME": "0.5s",
          "WEIGHT": "0.5"
        }, comment: "The JUDGE.\n\nThe TAURUS JUDGE is a close-range, high-spread high-ordanance weapon, similar in role to a shotgun but it fits in one hand. Despite the TAURUS JUDGE being designed to fire .410 shotshells, its rifled barrels qualify it as a regular, high calibre handgun under federal laws in Frieden and its surrounding areas.\n\nSurprisingly, the TAURUS JUDGE is popular amongst civillians for its versatility, close-range self defense, and home protection for its stopping power. It's effectiveness dwindles at longer ranges, being most effective at closer range." }],
        [".50 AE Home Defense Companion", { img: "images/tools/50-ae-home-defense-companion.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": ".50AE",
          "AUTO": "NO",
          "BURST": "NO",
          "STRENGTH": "1.75x",
          "AIM TIME": "0.75",
          "SWITCH TIME": "0.5s",
          "RPM": "120",
          "ALERT RADIUS": "600",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "8",
          "MINIMUM SPREAD": "1",
          "SPREAD INCREMENT": "0.5",
          "SPREAD DECREASE": "0.05/0.1s",
          "EQUIP TIME": "0.75s",
          "WEIGHT": "0.5"
        }, comment: "The .50 AE Home Defense Companion is an absurd, questionable variant of the STRIKER-12 that was rechambered to fire .50 AE. It was built on the STRIKER-12's frame, reusing almost of its parts with the exception of having rifled barrel and lacking a foregrip. The lack of a foregrip was done in order for the firearm to be legally classified as a \"pistol\", though at the cost of ergonomics and handling.\n\n..With a name like \"Home Defense Companion\", its rather misleading." }]
        ],
        5: [
        ["RSh-12", { img: "images/tools/rsh-12.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "12.7x55mm",
          "AUTO": "NO",
          "BURST": "NO",
          "STRENGTH": "1x",
          "AIM TIME": "0.7",
          "SWITCH TIME": "0.4s",
          "RPM": "300",
          "ALERT RADIUS": "650",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "2",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.25",
          "SPREAD DECREASE": "0.2/0.15s",
          "EQUIP TIME": "0.5s",
          "WEIGHT": "1"
        }, comment: "An incredibly heavy assault revolver, chambered for massive 12.7x55m rounds.\nIt has some unique properties, with the muzzle being on it's lower chamber instead. This design was done to significantly reduce muzzle flip and allows for better control of the very large rounds.\nIt is also made for special forces operations needing massive stopping power, with the gun itself being able to penetrate body armor anc incapacitate targets instantly.. Though it isn't used much often in real practices as the gun is just very heavy for a revolver and could only hold 5 bullets at a time, so it was left as a rather unpopular gun. Nonetheless, it was later known somewhat for the skilled usage by █████ █████ \"████ ███\" as he's able to use it more efficiently than others, being able to land the precise shots without being affected by it's weight and strange balance of the revolver.", textWiki: "RSH-12" }]
        ]
      }
    },
    {
      name: "HEAVY RIFLES",
      tiers: {
        5: [
        ["M320 GL", { img: "images/tools/m320-gl.webp", picCredit: "wiki", stats: {
          "CALIBER TYPE": "40x46mm",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "1.25x",
          "AIM TIME": "1",
          "SWITCH TIME": "0.1s",
          "RPM": "300",
          "ALERT RADIUS": "300",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "0",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.15/0.05s",
          "EQUIP TIME": "1s",
          "WEIGHT": "0.5"
        }, comment: "Menace.. I wouldn't want to be on the other side of that grenade launcher." }]
        ],
        6: [
        ["WC Bazooka", { img: "images/tools/wc-bazooka.webp", picCredit: "wiki", idName: "WC Rocket Launcher", stats: {
          "CALIBER TYPE": "Rocket",
          "AUTO": "YES",
          "BURST": "NO",
          "STRENGTH": "12.5x",
          "AIM TIME": "3.5",
          "SWITCH TIME": "2s",
          "RPM": "300",
          "ALERT RADIUS": "300",
          "RELOAD MODIFIER": "1",
          "WEAPON TYPE": "Manually-loaded",
          "MAX SPREAD": "15",
          "MINIMUM SPREAD": "0",
          "SPREAD INCREMENT": "0.1",
          "SPREAD DECREASE": "0.15/0.05s",
          "EQUIP TIME": "3s",
          "WEIGHT": "4"
        }, comment: "During development of Worst Company troops, still unsure why they would need them, Bartholomew strayed from the idea of using a gun after seeing how much work it takes to properly utilize one. And so, with the help of others, Bartholomew created the ROCKET LAUNCHER, a one of its kind, only for him. Originally, he was gonna use a simple Grenade Launcher but that wasn't as cool as this.", textWiki: "WC BAZOOKA" }]
        ]
      }
    },
    {
      name: "BLUDGEON",
      tiers: {
        1: [
        ["Frying Pan", { img: "images/tools/frying-pan.webp", picCredit: "wiki", stats: {
          "DAMAGE": "65",
          "DEFENSE BYPASS": "20",
          "AUTO": "NO",
          "BURST": "YES",
          "BURST AMOUNT": "3",
          "AIM TIME": "0.6",
          "SWITCH TIME": "0.5s",
          "SWING TIME": "0.5s",
          "ALERT RADIUS": "25",
          "RANGE": "4.5",
          "EQUIP TIME": "0.35s",
          "WEIGHT": "0.5"
        }, comment: "Abandoning its purpose of serving delicious food to others, it now is utilized to deliver the opposite feeling. Despite seeming heavy to wield as a weapon and possessing minimal potential, it surprisingly functions pretty well as one. But alas, this shouldn't be heavily relied on, as not everyone will falter to the cold, metallic side of a frying pan." }],
        ["Pipe", { img: "images/tools/pipe.webp", picCredit: "wiki", stats: {
          "DAMAGE": "50",
          "DEFENSE BYPASS": "25",
          "AUTO": "NO",
          "BURST": "YES",
          "BURST AMOUNT": "2",
          "AIM TIME": "0.6",
          "SWITCH TIME": "0.5s",
          "SWING TIME": "0.5s",
          "ALERT RADIUS": "25",
          "RANGE": "5",
          "EQUIP TIME": "0.25s",
          "WEIGHT": "0.5"
        }, comment: "Due to the raid hosted by many scavengers and rogues, the sewers have been taken over and used as base for them. How selfish. Many pipes were destroyed in the process, pieces of them scattering everywhere, as some decided to take them home. The metal composition it has gives it a strong and tough shell, which can be dangerous for the body, permitting it to possibly fracture a bone or two under the right conditions." }],
        ["Chaos hammer", { img: "images/tools/chaos-hammer.webp", picCredit: "wiki", hidden: true, special: true, stats: {
          "DAMAGE": "60",
          "DEFENSE BYPASS": "0",
          "AUTO": "NO",
          "BURST": "NO",
          "AIM TIME": "1.25",
          "SWITCH TIME": "0.9s",
          "SWING TIME": "0.9s",
          "ALERT RADIUS": "25",
          "RANGE": "6",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "1"
        }, comment: "" }],
        ["Hammer", { img: "images/tools/hammer.webp", picCredit: "wiki", stats: {
          "DAMAGE": "110",
          "DEFENSE BYPASS": "35",
          "AUTO": "NO",
          "BURST": "NO",
          "AIM TIME": "1",
          "SWITCH TIME": "0.75s",
          "SWING TIME": "0.75s",
          "ALERT RADIUS": "25",
          "RANGE": "4.5",
          "EQUIP TIME": "0.65s",
          "WEIGHT": "0.75"
        }, comment: "Widely recognized for its usage in construction work, the Hammer was liked by all workers. However, after the rebellion, it quickly became a common self defense option, as it worked well as one. But don't be mistaken, for its size, it is a heavy tool that can deliver a powerful blow, displacing someone's head entirely. This instrument, much like other cheap gear, is commonly used by the Box Clan for how easy it is to find and use. It works out for them, as their massive numbers make it difficult to arm everyone, so these frequently discovered items help out." }]
        ],
        2: [
        ["Crowbar", { img: "images/tools/crowbar.webp", picCredit: "wiki", stats: {
          "DAMAGE": "80",
          "DEFENSE BYPASS": "30",
          "AUTO": "YES",
          "BURST": "NO",
          "AIM TIME": "0.6",
          "SWITCH TIME": "0.06s",
          "SWING TIME": "0.5s",
          "ALERT RADIUS": "25",
          "RANGE": "4.75",
          "EQUIP TIME": "0.5s",
          "WEIGHT": "0.75"
        }, comment: "The crowbar's design can be strange at first, but you can get the hang of using it as a weapon. Popularized by one free man, who was at liberty once having escaped all the chaos, some Box Clan members believe this weapon brings good luck. So, many of them use it, wanting to follow in his footsteps and possibly exit the anarchy for their own. Hey, isn't it strange all of these crowbars are red, and only red?" }],
        ["Shovel", { img: "images/tools/shovel.webp", picCredit: "wiki", stats: {
          "DAMAGE": "100",
          "DEFENSE BYPASS": "60",
          "AUTO": "NO",
          "BURST": "NO",
          "AIM TIME": "1",
          "SWITCH TIME": "0.25s",
          "SWING TIME": "0.25s",
          "ALERT RADIUS": "25",
          "RANGE": "4",
          "EQUIP TIME": "0.4s",
          "WEIGHT": "0.75"
        }, comment: "The shovel is another tool that has gone missing, like the pickaxe, befalling the fate of being bought out by many construction teams in order to get to work on the unrevealed project. Some still lie around, unused as they don't seem as favorable as a weapon over other instruments. Despite that, its blow can still deliver a stunning hit, even if it's not too lethal." }],
        ["Electric Guitar", { img: "images/tools/electric-guitar.webp", picCredit: "wiki", stats: {
          "DAMAGE": "150",
          "DEFENSE BYPASS": "60",
          "AUTO": "NO",
          "BURST": "YES",
          "BURST AMOUNT": "2",
          "AIM TIME": "1",
          "SWITCH TIME": "0.5s",
          "SWING TIME": "0.5s",
          "ALERT RADIUS": "125",
          "RANGE": "5.5",
          "EQUIP TIME": "0.5s",
          "WEIGHT": "1.25"
        }, comment: "Do you think you can play this instrument? A heavy, electric guitar used for playing a variety of tunes, due to their versatile range of tones. It became well recognized after the fame of the rockstar Frank Sebastian, prior to the rebellion. Unfortunately, instead of being this cool in the present as well, it's just another, ordinary weapon for self defense. However, it can be loud at times, still trying to play the same songs it once did. Even if it's not plugged in. Hey... wait... how does that work?" }],
        ["Baseball Bat", { img: "images/tools/baseball-bat.webp", picCredit: "wiki", stats: {
          "DAMAGE": "150",
          "DEFENSE BYPASS": "55",
          "AUTO": "NO",
          "BURST": "NO",
          "AIM TIME": "1.25",
          "SWITCH TIME": "0.8s",
          "SWING TIME": "0.8s",
          "ALERT RADIUS": "25",
          "RANGE": "5.5",
          "EQUIP TIME": "0.9s",
          "WEIGHT": "1"
        }, comment: "Many weapons' reliability can differ depending on their conditions. Some can be rare to find, some can be weaker in strength or too heavy to carry around. But, the Baseball Bat (specifically, the wooden variant, as the metal ones have been kept inside of facilities, encased as of 2018, due to the rebellion encouraging stealing) is best to use as a weapon. It can do well in almost every situation, so you best be happy if you're armed with it. Just swing carefully, as it is still weighty." }],
        ["Nightstick", { img: "images/tools/nightstick.webp", picCredit: "wiki", stats: {
          "DAMAGE": "100",
          "DEFENSE BYPASS": "35",
          "AUTO": "NO",
          "BURST": "NO",
          "AIM TIME": "0.75",
          "SWITCH TIME": "0.6s",
          "SWING TIME": "0.6s",
          "ALERT RADIUS": "25",
          "RANGE": "4.5",
          "EQUIP TIME": "0.25s",
          "WEIGHT": "0.5"
        }, comment: "The customary weapon used against riots by the authorities to stop them in their tracks or to prevent the masses from overwhelming them. Their ability to be agile and deliver hard hitting swings quickly served of great use to them. It worked for the time being, putting injust and loud civilians in their place. However, eventually, the people became stronger, leading to this tool quickly being abandoned since it wasn't keeping up. The Harnicia Police Department and some forces of the government still use it, but their users are designed with the weapon in mind, instead of it being a secondary option." }]
        ],
        3: [
        ["S-Ampule's Injector", { img: "images/tools/s-ampule-s-injector.webp", picCredit: "wiki", hidden: true, special: true, stats: {
          "DAMAGE": "30",
          "DEFENSE BYPASS": "0",
          "AUTO": "NO",
          "BURST": "YES",
          "BURST AMOUNT": "30",
          "AIM TIME": "0.5",
          "SWITCH TIME": "0.07s",
          "SWING TIME": "0.07s",
          "ALERT RADIUS": "25",
          "RANGE": "4",
          "EQUIP TIME": "0.25s",
          "WEIGHT": "0.25"
        }, comment: "" }],
        ["Bloodiron Forge", { img: "images/tools/bloodiron-forge.webp", picCredit: "wiki", special: true, stats: {
          "DAMAGE": "222",
          "DEFENSE BYPASS": "66",
          "AUTO": "NO",
          "BURST": "NO",
          "AIM TIME": "0.75",
          "SWITCH TIME": "1s",
          "SWING TIME": "1s",
          "ALERT RADIUS": "25",
          "RANGE": "4",
          "EQUIP TIME": "0.5s",
          "WEIGHT": "1.25"
        }, comment: "" }],
        ["Sledgehammer", { img: "images/tools/sledgehammer.webp", picCredit: "wiki", stats: {
          "DAMAGE": "400",
          "DEFENSE BYPASS": "100",
          "AUTO": "NO",
          "BURST": "NO",
          "AIM TIME": "1.25",
          "SWITCH TIME": "0.9s",
          "SWING TIME": "0.9s",
          "ALERT RADIUS": "25",
          "RANGE": "6.5",
          "EQUIP TIME": "1.25s",
          "WEIGHT": "2"
        }, comment: "If the strength of previous weapons wasn't enough, the Sledgehammer has possibly the most vigorous potential out of all of them. Despite the fact that its heaviness can make it unappealing, you're compensated by its ability to break skulls in an instant. Armor can do little to stop it, as one blow makes the target jelly. If in the right hands, swinging at the right time, it can be very dangerous. This weapon is very liked by the more advanced members of the Box Clan, as its power makes it a preferable option." }],
        ["Golf Club", { img: "images/tools/golf-club.webp", picCredit: "wiki", stats: {
          "DAMAGE": "70",
          "DEFENSE BYPASS": "30",
          "AUTO": "NO",
          "BURST": "NO",
          "AIM TIME": "0.5",
          "SWITCH TIME": "0.75s",
          "SWING TIME": "0.75s",
          "ALERT RADIUS": "25",
          "RANGE": "6.5",
          "EQUIP TIME": "0.25s",
          "WEIGHT": "0.5"
        }, comment: "Despite the idea that a golf club would seem very unappealing as a weapon in combat, it actually can, surprisingly, prove of use. You can apply the same practice you already do in golf to fighting; Its light weight makes it easy to carry around and fast to swing, so you can be very agile with this without issue. Golf was never a significant matter here, but a small community still exists. Assumably, it's long gone, considering recent events." }],
        ["Brass Knuckle", { img: "images/tools/brass-knuckle.webp", picCredit: "wiki", stats: {
          "DAMAGE": "50",
          "DEFENSE BYPASS": "40",
          "AUTO": "YES",
          "BURST": "NO",
          "AIM TIME": "0.5",
          "SWITCH TIME": "0.05s",
          "SWING TIME": "0.35s",
          "ALERT RADIUS": "25",
          "RANGE": "3",
          "EQUIP TIME": "0s",
          "WEIGHT": "0.25"
        }, comment: "You don't always have to resort to some sort of tool to fight against people, your fists work just fine. But, one punch won't be enough for a kill, and many won't go down after one either. So, it's best to use something that reinforces your knuckles and strengthens your attacks. It's very light, so you can be agile as much as you wish. People who properly know how to fight with these aren't a joke, but you won't see any of them, as guns are always the better play." }],
        ["Morning Star", { img: "images/tools/morning-star.webp", hidden: true, special: true, stats: {
          "DAMAGE": "300",
          "DEFENSE BYPASS": "90",
          "AUTO": "No",
          "BURST": "YES",
          "BURST AMOUNT": "3",
          "AIM TIME": "0.5s",
          "SWITCH TIME": "0.5s",
          "SWING TIME": "0.5s",
          "ALERT RADIUS": "25",
          "RANGE": "4",
          "EQUIP TIME": "0.75s",
          "WEIGHT": "1.25"
        } }]
        ],
        4: [
        ["Knuckle Dusters", { img: "images/tools/knuckle-dusters.webp", picCredit: "wiki", stats: {
          "DAMAGE": "90",
          "DEFENSE BYPASS": "60",
          "AUTO": "YES",
          "BURST": "NO",
          "AIM TIME": "0.5",
          "SWITCH TIME": "0.05s",
          "SWING TIME": "0.35s",
          "ALERT RADIUS": "25",
          "RANGE": "4.25",
          "EQUIP TIME": "0s",
          "WEIGHT": "0.25"
        }, comment: "A variation of brass knuckles with sawblade tips, designed to boost damage and pierce into people's skins. They're great for hand to hand combats and they ABSOLUTELY hurt. Not many of these exists in the city, however it seems that the Carter Family somehow still have possession of these things" }]
        ],
        5: [
        ["Ruler", { img: "images/tools/ruler.webp", hidden: true, gold: true, stats: {
          "DAMAGE": "10000000000000000",
          "DEFENSE BYPASS": "999",
          "AUTO": "No",
          "BURST": "YES",
          "AIM TIME": "1s",
          "SWITCH TIME": "0.25s",
          "SWING TIME": "0.25s",
          "ALERT RADIUS": "25",
          "RANGE": "8",
          "EQUIP TIME": "0.4s",
          "WEIGHT": "0.25"
        } }]
        ],
        7: [
        ["Garden Gnome", { gold: true, facts: ["UNDROPPABLE"], img: "images/tools/garden-gnome.webp", stats: {
          "DAMAGE": "70",
          "DEFENSE BYPASS": "100",
          "AUTO": "NO",
          "BURST": "NO",
          "AIM TIME": "0.75",
          "SWITCH TIME": "0.8s",
          "SWING TIME": "0.8s",
          "ALERT RADIUS": "25",
          "RANGE": "6",
          "EQUIP TIME": "0.5s",
          "WEIGHT": "8.5"
        }, comment: "I have no idea how this is utilized as anything, it's merely a decoration. Though, it's worth noting that some people really love this thing. So much so it got banned once, only for it to come back away. Some yellow dude and a dude who was popular for 'tutorials' were apart of that group. Examining it a little closer you can see specks of space dust." }]
        ]
      }
    },
    {
      name: "SHARP",
      tiers: {
        1: [
        ["Kitchen Knife", { img: "images/tools/kitchen-knife.webp", picCredit: "wiki", stats: {
          "DAMAGE": "45",
          "DEFENSE BYPASS": "0",
          "AUTO": "YES",
          "BURST": "NO",
          "AIM TIME": "0.5",
          "SWITCH TIME": "0.05s",
          "SWING TIME": "0.45s",
          "ALERT RADIUS": "25",
          "RANGE": "4.5",
          "EQUIP TIME": "0.25s",
          "WEIGHT": "0.25"
        }, comment: "The kitchen knife is another example of a household item being turned into a deadly weapon all in the name of self defense. Not many abide by that 'self defense' part, rather choosing to rob and impale others out of their own volition. There is no exception to this rule, as you can even look at a pair of scissors and, with the right mindset, use it to attack. The rebellion has really changed everything for the worst, yet it still hasn't changed Tofuu's mind." }],
        ["Balisong", { img: "images/tools/balisong.webp", picCredit: "wiki", stats: {
          "DAMAGE": "35",
          "DEFENSE BYPASS": "0",
          "AUTO": "YES",
          "BURST": "NO",
          "AIM TIME": "0.25",
          "SWITCH TIME": "0.025s",
          "SWING TIME": "0.275s",
          "ALERT RADIUS": "25",
          "RANGE": "3",
          "EQUIP TIME": "0.1s"
        }, comment: "The Balisong is a well known self defense weapon, its lightness fitting into anyone's pockets whilst still delivering blows that could scare off attackers. However, as more and more people got their hands on dangerous firearms and improved tools in terms of close quarter combat, this tiny knife became out of date quick. Due to this, it can be a rare sight to see, so maybe take it for yourself if you ever spot it, because it's really cool flipping it around in your hands!" }],
        ["Dagger", { img: "images/tools/dagger.webp", picCredit: "wiki", hidden: true, special: true, stats: {
          "DAMAGE": "65",
          "DEFENSE BYPASS": "30",
          "AUTO": "YES",
          "BURST": "NO",
          "AIM TIME": "1",
          "SWITCH TIME": "0.1s",
          "SWING TIME": "0.25s",
          "ALERT RADIUS": "25",
          "RANGE": "3",
          "EQUIP TIME": "0.25s",
          "WEIGHT": "0.25"
        }, comment: "A small and sharp dagger. The shape is mostly stylish, but it is also usable in the arts of cooking and assassinations!" }],
        ["Cleaver", { img: "images/tools/cleaver.webp", picCredit: "wiki", stats: {
          "DAMAGE": "35",
          "DEFENSE BYPASS": "0",
          "AUTO": "NO",
          "BURST": "YES",
          "BURST AMOUNT": "3",
          "AIM TIME": "0.25",
          "SWITCH TIME": "0.25s",
          "SWING TIME": "0.25s",
          "ALERT RADIUS": "25",
          "RANGE": "4.5",
          "EQUIP TIME": "0.25s",
          "WEIGHT": "0.5"
        }, comment: "A classic Cleaver, utilized for chopping large stacks of meat into little pieces that can be sold almost anywhere. Within Cahem, these are sold out at many appliance shops, as they are necessary for the vast amount of butcher shops that can be found there. The people there are pure blooded carnivores, boasting a huge love for meat. On top of this, this tool was also popularized by the story of The Peric Butcher where an old timed butcher strangely went berserk. Due to this tale, some fear this instrument, believing that it is possibly cursed. It isn't." }]
        ],
        2: [
        ["Combat Knife", { img: "images/tools/combat-knife.webp", picCredit: "wiki", stats: {
          "DAMAGE": "60",
          "DEFENSE BYPASS": "0",
          "AUTO": "YES",
          "BURST": "NO",
          "AIM TIME": "0.5",
          "SWITCH TIME": "0.05s",
          "SWING TIME": "0.4s",
          "ALERT RADIUS": "25",
          "RANGE": "4.5",
          "EQUIP TIME": "0.15s",
          "WEIGHT": "0.25"
        }, comment: "The military needed a light, yet dangerous weapon that their troops could use when needing to resort to close quarters combat. Eventually, and quickly, it was decided that they would utilize a military combat knife, designed to be the best for them. However, after popular request of many civilians, this weapon became available to the public, being sold by entrusted shops. Of course, trust doesn't matter when all can be raided and stolen, so many of them were forcefully taken." }],
        ["Machete", { img: "images/tools/machete.webp", picCredit: "wiki", stats: {
          "DAMAGE": "170",
          "DEFENSE BYPASS": "0",
          "AUTO": "NO",
          "BURST": "NO",
          "AIM TIME": "0.65",
          "SWITCH TIME": "0.5s",
          "SWING TIME": "0.5s",
          "ALERT RADIUS": "25",
          "RANGE": "5.25",
          "EQUIP TIME": "0.4s",
          "WEIGHT": "0.75"
        }, comment: "Commonly found as a weapon of Bayak gangs, it made its way into Frieden after countless smugglers with contraband got caught with them. They were confiscated until further notice, but that notice never came, as the rebellion happened before it. Many scavengers got their hands on them, using them due to their simplicity and light weighted swings." }],
        ["Bearded Axe", { img: "images/tools/bearded-axe.webp", picCredit: "wiki", special: true, stats: {
          "DAMAGE": "120",
          "DEFENSE BYPASS": "50",
          "AUTO": "NO",
          "BURST": "NO",
          "AIM TIME": "0.8",
          "SWITCH TIME": "0.5s",
          "SWING TIME": "0.5s",
          "ALERT RADIUS": "25",
          "RANGE": "6",
          "EQUIP TIME": "0.75s",
          "WEIGHT": "1"
        }, comment: "This axe was used across Europe in Medieval times, both as a tool and weapon. The lower portion of the axe bit is sharp and provides a wide cutting surface for the weapon while keeping its mass relatively low. Due to its mass, some people have used this axe as a dual-wielding weapon too or as a throwable axe, Either way.. people will use whatever technique they can think of if it means you get the successful kill." }],
        ["Atuned Skewer", { img: "images/tools/atuned-skewer.webp", picCredit: "wiki", hidden: true, special: true, stats: {
          "DAMAGE": "90",
          "DEFENSE BYPASS": "80",
          "AUTO": "NO",
          "BURST": "YES",
          "BURST AMOUNT": "2",
          "AIM TIME": "0.7",
          "SWITCH TIME": "0.5s",
          "SWING TIME": "0.5s",
          "ALERT RADIUS": "25",
          "RANGE": "6",
          "EQUIP TIME": "0.75s",
          "WEIGHT": "1.25"
        }, comment: "A type of spears that was made for an unnamed king, with many parts of the history seemingly lost to time. What's left of this king's legacy.. are old paintings that shows his prowness and this weapon's lasting existence today." }],
        ["Pickaxe", { img: "images/tools/pickaxe.webp", picCredit: "wiki", stats: {
          "DAMAGE": "100",
          "DEFENSE BYPASS": "40",
          "AUTO": "NO",
          "BURST": "YES",
          "BURST AMOUNT": "2",
          "AIM TIME": "1",
          "SWITCH TIME": "0.6s",
          "SWING TIME": "0.6s",
          "ALERT RADIUS": "25",
          "RANGE": "5.25",
          "EQUIP TIME": "0.65s",
          "WEIGHT": "1"
        }, comment: "A pickaxe, these are rare nowadays. Many of them were bought out days prior to the rebellion for the mines in order to start work on a project. This project was never exactly revealed to the public, so it was left as a mystery. Tons were disappointed when finding that they were unable to purchase a utility that is recognized due to D.H because of his background. It is very strong as a weapon though, its sharp edge is more than enough to tear through a limb, which makes up for its heaviness." }],
        ["Claymore", { img: "images/tools/claymore.webp", picCredit: "wiki", hidden: true, special: true, stats: {
          "DAMAGE": "180",
          "DEFENSE BYPASS": "50",
          "AUTO": "NO",
          "BURST": "NO",
          "AIM TIME": "1.5",
          "SWITCH TIME": "0.75s",
          "SWING TIME": "0.75s",
          "ALERT RADIUS": "25",
          "RANGE": "4",
          "EQUIP TIME": "1s",
          "WEIGHT": "1.25"
        }, comment: "A double edged blade that was used in the late Medieval and early modern periods, It is relatively heavy and meant to be wielded two-handed, characterized by cross hilt with forward-sloping quillons with quatrefoil terminations." }],
        ["Ice Pick", { img: "images/tools/ice-pick.webp", picCredit: "wiki", stats: {
          "DAMAGE": "90",
          "DEFENSE BYPASS": "0",
          "AUTO": "NO",
          "BURST": "YES",
          "BURST AMOUNT": "2",
          "AIM TIME": "0.5",
          "SWITCH TIME": "0.5s",
          "SWING TIME": "0.5s",
          "ALERT RADIUS": "25",
          "RANGE": "4.75",
          "EQUIP TIME": "0.25s",
          "WEIGHT": "0.5"
        }, comment: "Despite the fact that they would seem fairly uncommon in Frieden, since this place isn't particularly cold as Fior for you to be hiking anywhere, they still make frequent appearances. And it's great that they do, as their purpose, being able to concentrate all of their force into one point, works well in a fight. On top of that, they can even help you climb any sloped terrain, so it still serves its original purpose in a way." }]
        ],
        3: [
        ["Power Drill", { img: "images/tools/power-drill.webp", picCredit: "wiki", stats: {
          "DAMAGE": "25",
          "DEFENSE BYPASS": "25",
          "AUTO": "YES",
          "BURST": "NO",
          "AIM TIME": "0.5",
          "SWITCH TIME": "0.05s",
          "SWING TIME": "0.07s",
          "ALERT RADIUS": "75",
          "RANGE": "4",
          "EQUIP TIME": "0.25s",
          "WEIGHT": "0.5"
        }, comment: "One of the most important tools in construction work, creating space by boring holes in which can be put bolts that help keep things in place or bring stability to structures. Many scavengers are in search of one, as its special ability of just being able to hold the trigger as the drill spins deeper into the target has a simplicity that many desire. However, it can also penetrate armor, as it slowly creates a hole through it and reaching the vulnerable skin." }],
        ["P-Ampule's Injector", { img: "images/tools/p-ampule-s-injector.webp", picCredit: "wiki", hidden: true, special: true, stats: {
          "DAMAGE": "30",
          "DEFENSE BYPASS": "0",
          "AUTO": "NO",
          "BURST": "YES",
          "BURST AMOUNT": "30",
          "AIM TIME": "0.5",
          "SWITCH TIME": "0.07s",
          "SWING TIME": "0.07s",
          "ALERT RADIUS": "25",
          "RANGE": "4",
          "EQUIP TIME": "0.25s",
          "WEIGHT": "0.25"
        }, comment: "" }],
        ["Fire Axe", { img: "images/tools/fire-axe.webp", picCredit: "wiki", stats: {
          "DAMAGE": "275",
          "DEFENSE BYPASS": "40",
          "AUTO": "NO",
          "BURST": "NO",
          "AIM TIME": "1",
          "SWITCH TIME": "0.65s",
          "SWING TIME": "0.65s",
          "ALERT RADIUS": "25",
          "RANGE": "6.5",
          "EQUIP TIME": "0.9s",
          "WEIGHT": "1.25"
        }, comment: "Fire axes have been kept around, despite their original purpose of chopping down trees being entirely scrapped, being another strong, yet rare, weapon. Many scavengers wish to find one, as they believe their power is very, very appealing. Its sharp edge make its swings deadly, as it can easily pierce through flesh, making you bleed heavily in the case that you survived. Due to this, any facility that held them were instructed to make sure these don't get out. However, their count has significantly decreased as many were mysteriously taken, alongside sledgehammers, during the period of a few days." }],
        ["Spinal-lance", { img: "images/tools/spinal-lance.webp", picCredit: "wiki", hidden: true, special: true, stats: {
          "DAMAGE": "150",
          "DEFENSE BYPASS": "60",
          "AUTO": "NO",
          "BURST": "NO",
          "AIM TIME": "0.7",
          "SWITCH TIME": "1s",
          "SWING TIME": "1s",
          "ALERT RADIUS": "25",
          "RANGE": "5",
          "EQUIP TIME": "0.5s",
          "WEIGHT": "1"
        }, comment: "Sharp and strong lance made from the mudskipper's remains. Commonly used in the maw by survivors around the tunnels of this place. Sometimes, people even elicit a hunt for these creatures in order to sustain themselves. Their strange exposed branches are also used for culinary dishes. When put into boiling water, they will eventually soften down and create delicious strands of meat.. people have described the taste to be similarly to chickens.\n\nWhile their meats are mostly used for day-to-day meals, its tongue seems to have some unique properties.. like being able to penetrate humans with powerful force or to dig deep burrows in the underground. It's quite good as a really durable weapon." }],
        ["W-Ampule's Injector", { img: "images/tools/w-ampule-s-injector.webp", picCredit: "wiki", hidden: true, special: true, stats: {
          "DAMAGE": "30",
          "DEFENSE BYPASS": "0",
          "AUTO": "NO",
          "BURST": "YES",
          "BURST AMOUNT": "30",
          "AIM TIME": "0.5",
          "SWITCH TIME": "0.07s",
          "SWING TIME": "0.07s",
          "ALERT RADIUS": "25",
          "RANGE": "4",
          "EQUIP TIME": "0.25s",
          "WEIGHT": "0.25"
        }, comment: "" }]
        ],
        4: [
        ["Katana", { img: "images/tools/katana.webp", picCredit: "wiki", hidden: true, stats: {
          "DAMAGE": "200",
          "DEFENSE BYPASS": "0",
          "AUTO": "NO",
          "BURST": "YES",
          "BURST AMOUNT": "2",
          "AIM TIME": "0.75",
          "SWITCH TIME": "0.5s",
          "SWING TIME": "0.5s",
          "ALERT RADIUS": "25",
          "RANGE": "6",
          "EQUIP TIME": "0.65s",
          "WEIGHT": "1"
        } }],
        ["Runes Saber", { img: "images/tools/runes-saber.webp", picCredit: "wiki", hidden: true, special: true, stats: {
          "DAMAGE": "300",
          "DEFENSE BYPASS": "75",
          "AUTO": "NO",
          "BURST": "NO",
          "AIM TIME": "1.4",
          "SWITCH TIME": "0.75s",
          "SWING TIME": "0.75s",
          "ALERT RADIUS": "25",
          "RANGE": "4",
          "EQUIP TIME": "0.3s",
          "WEIGHT": "1.25"
        }, comment: "" }],
        ["Chainsaw", { img: "images/tools/chainsaw.webp", picCredit: "wiki", stats: {
          "DAMAGE": "40",
          "DEFENSE BYPASS": "65",
          "AUTO": "YES",
          "BURST": "NO",
          "AIM TIME": "0.5",
          "SWITCH TIME": "0.05s",
          "SWING TIME": "0.05s",
          "ALERT RADIUS": "500",
          "RANGE": "5.5",
          "EQUIP TIME": "0s",
          "WEIGHT": "1.25"
        }, comment: "The cutter teeth are sharpened to perfection, giving it an aspect akin to a razor blade that can trivially pierce through any type of flesh, able to reach the bone without issue. Any body armor only delays the inevitable, as the it continues driving deeper until it reaches past any sort of protection, ripping you to shreds within seconds. Chainsaws are a delicacy after the rebellion, as their lethality and brutality are loved by many, making it a high demand weapon. Fortunately (or unfortunately, depending on your view), most of them have already been taken by others. However, it doesn't make for a good sneak attack, as the revving on it can easily alert anyone nearby. On top of this, it also consumes gasoline, which is a limited resource in these times.\nMost commonly wanted by the Arctic Faction in Fior, as their preference for such an efficient tool of destruction, or the strength of it, pique their interest, making this an excellent option for their strongest members." }],
        ["Halberd", { img: "images/tools/halberd.webp", picCredit: "wiki", stats: {
          "DAMAGE": "300",
          "DEFENSE BYPASS": "50",
          "AUTO": "YES",
          "BURST": "NO",
          "AIM TIME": "1.25",
          "SWITCH TIME": "0.125s",
          "SWING TIME": "0.5s",
          "ALERT RADIUS": "25",
          "RANGE": "10",
          "EQUIP TIME": "1s",
          "WEIGHT": "1"
        }, comment: "Typically used for medieval times, this weapon still serves large use today (of course, if you find one). The combined power of a spike and an axe can do wonders, run creative with your attacks." }]
        ],
        7: [
        ["Greatsword", { img: "images/tools/greatsword.webp", hidden: true, gold: true, stats: {
          "DAMAGE": "1500",
          "DEFENSE BYPASS": "80",
          "AUTO": "NO",
          "BURST": "NO",
          "AIM TIME": "3s",
          "SWITCH TIME": "0.5s",
          "SWING TIME": "0.5s",
          "ALERT RADIUS": "25",
          "RANGE": "12",
          "EQUIP TIME": "3s",
          "WEIGHT": "3"
        }, comment: "Forged from underground metals, this Greatsword is made for the most chivalrous knights. Of course, you don't fit that role, but who says you can't use this awesome weapon?" }],
        ["Vanguard Blade", { hidden: true, gold: true }]
        ],
        8: [
        ["Excalibur?", { img: "images/tools/excalibur.webp", picCredit: "wiki", hidden: true, special: true, stats: {
          "DAMAGE": "600",
          "DEFENSE BYPASS": "100",
          "AUTO": "NO",
          "BURST": "NO",
          "AIM TIME": "2",
          "SWITCH TIME": "1.25s",
          "SWING TIME": "1.25s",
          "ALERT RADIUS": "25",
          "RANGE": "6",
          "EQUIP TIME": "1s",
          "WEIGHT": "3"
        }, comment: "" }],
        ["Calderae", { img: "images/tools/calderae.webp", picCredit: "wiki", hidden: true, special: true, stats: {
          "DAMAGE": "130",
          "DEFENSE BYPASS": "50",
          "AUTO": "NO",
          "BURST": "NO",
          "AIM TIME": "1.2",
          "ALERT RADIUS": "25",
          "RANGE": "7",
          "EQUIP TIME": "0.8s",
          "WEIGHT": "1.25"
        } }]
        ]
      }
    },
    { name: "ETHEREAL",     tiers: {} },
    {
      name: "UTILITY",
      tiers: {
        1: [
        ["T$", { img: "images/tools/t-dollar.webp", comment: "For many decades, the main currency that everybody used would be the Dollar, as it was easily recognized worldwide. This simplicity was liked by the civilians, but wouldn't last forever. Once Tofuu was voted president, it was quickly switched to a new fresh, crisp currency known as the T$. In his first announcement relating to this replacement, it was called the Tau bill. However, as time went on, it was slowly, and quietly, getting called the Tofuu dollar. In the present (prior to the rebellion), it silently, and permanently, was switched into this new iteration, despite the many negative opinions of the civilians. Another representation of his narcissism.\nNowadays, in the current state of the world, this item holds little to no value for many, instead being a silly joke. Everyone is more interested in firearms and gear or scrap metal that can be used for defensive purposes, so you'd be thought a fool if you had more than even 10 T$." }],
        ["Flashlight", { img: "images/tools/flashlight.webp", stats: {
          "WEIGHT": "0.25"
        }, comment: "With all the power of several buildings going haywire and not functioning, this electronic tool is handy for illuminating dark areas! It lets you see even in the dead of the night, an advantage may wish to have. Though, strangely never needs to change batteries..." }],
        ["Wallet", { img: "images/tools/wallet.webp", stats: {
          "WEIGHT": "0.25"
        }, comment: "Handy gadget that helps with storing personal valuables all in its tiny inside. Helps you keep your pockets more clear by keeping anything you need inside, such as: keys, keycards, cards or perhaps even money! If anyone still accepts that currency..." }],
        ["Watch", { img: "images/tools/watch.webp", comment: "Pretty self-explanatory, what more can I say? Lets you check the time, making you aware of the approaching, dangerous night. Unfortunately, it doesn't have many qualities as other more, advanced watches have. You can't even see how many days are left..." }],
        ["Lantern", { img: "images/tools/lantern.webp", stats: {
          "WEIGHT": "0.25"
        }, comment: "With all the power of several buildings going haywire and not functioning, this electronic tool is handy for illuminating dark areas! It lets you see even in the dead of the night, an advantage may wish to have. Man, if only it came in more diverse colors, such as purple or maybe even blue..." }],
        ["E3K Cola...", { img: "images/tools/e3k-cola-dots.webp", stats: {
          "WEIGHT": "0.25"
        }, comment: "Empty E3K cola, what a stupid joke! Even if its taste is terrible, it's still a drink! Why must these damned scavengers be unable to share share and, instead, litter?!" }],
        ["FIREARM & SELF DEFENSE Key", { img: "images/tools/firearm-and-self-defense-key.webp", stats: {
          "WEIGHT": "0.25"
        }, comment: "A key that unlocks the tutorial's FIREARM & SELF DEFENSE door!" }]
        ],
        2: [
        ["First Aid Kit (FAK)", { img: "images/tools/first-aid-kit-fak.webp", stats: {
          "WEIGHT": "0.5"
        }, comment: "A compressed, tightly sealed medical First Aid Kit containing up to three bandages, alongside the necessary tools to properly sew a wound. With injuries becoming apart of your day to day life and more deadlier as firearms become more present within everyone's arsenal, recovering quickly during a battle is a hefty advantage. Unfortunately, the numerous scavengers have already stolen many, preferring to keep it to themselves, but their production is in high want." }],
        ["W.C Splint", { img: "images/tools/w-c-splint.webp", stats: {
          "WEIGHT": "0.25"
        }, comment: "These splints are one of Worst Company's more known products, as they find more use in these times rather than anything else they've made publicly. Originally started production when the rebellion was at its peak, creating them at a fast rate to sell them to anarchists which have suffered fractures. This decision was wise, as it generated them a lot of profit, since money still had some sort of value, as people thought there'd be a chance Tofuu would change his mind. Such wealth let them pass their limits, turning into what they are now.\nThis tool battled with Violet's own variant, but this iteration won the heart of the customers, being preferred over the much more professional one. Despite being considered low quality by Violet herself, this splint subverted many expectations." }],
        ["Wiring Kit", { img: "images/tools/wiring-kit.webp", stats: {
          "WEIGHT": "0.5"
        }, comment: "One of Worst Company's first products, helping for fixing anything wires related. A lot of people got confused when it said \"W.C.\" on it, instead of Worst Company, thinking it was some sort of toilet device. Any events relating to this issue should be ignored. It's really simple to use, no way it can be confusing for most people." }],
        ["Compass", { img: "images/tools/compass.webp", comment: "Find yourself lost? A compass can get you on your way, guiding you by describing you the cardinal direction. Handy gadget to keep you aware of what direction you can go." }],
        ["E3K Radio", { img: "images/tools/e3k-radio.webp", stats: {
          "WEIGHT": "0.25"
        }, comment: "Soothing or bustling loud music, helpful for distracting enemies. No the radio isn't live, the tracks are stored inside and can't be customized. One of the most criticized aspects of the radio. No one likes E3K." }],
        ["Aseptic Bandage", { img: "images/tools/aseptic-bandage.webp", stats: {
          "WEIGHT": "0.25"
        }, comment: "Before the rebellion happened, and eventually settled down, a common medical item sold in clinics was the Aspectic Bandage. Back then, the presence of medical First Aid Kits made this item unnecessary to have, as the kit would already contain three bandages ready to be utilized at any moment. However, in the present, these light bandages can be used quickly to seal a bleeding wound without having to carry an entire kit and take extra time taking the needed item out of it." }],
        ["Skateboard", { img: "images/tools/skateboard.webp", comment: "Useful tool for transportation, insanely popular in more urban districts and can be found nearly everywhere! Sadly skateboarding isn't a common practice in lesser urban places. Though, at least for the more fortunate people they get to have tons of skateboards." }],
        ["Medical Pouch (MP)", { img: "images/tools/medical-pouch-mp.webp", special: true, stats: {
          "WEIGHT": "0.5"
        }, comment: "A medical First Aid Kit, usually used for emergenices, now used for wound obtainable and everyone wants one. This kit only comes with bandages to help with bleeding. It's a bit of surprise it doesn't have other tools, especially when it's so necessary in the middle of a whole warzone." }],
        ["Flare Gun", { img: "images/tools/flare-gun.webp", stats: {
          "EQUIP TIME": "0.65",
          "WEIGHT": "0.25"
        }, comment: "Useful utility signal tool that can discharge flares into the sky, great for signaling an emergency!" }],
        ["E3K Cola", { img: "images/tools/e3k-cola.webp", stats: {
          "WEIGHT": "0.25"
        }, comment: "A terrible tasting soda, described as a carbonated drink, but, despite all this, it fulfills its role of an energy drink. Advertised heavily only to flop and fail, as it didn't live up to the standards it was given by the creators. You can try arguing that taste is a subjective topic, and that this soda can surely be enjoyed, but numerous people collectively agree that it tastes horrendous. The efforts put into this idea to be realized were in vain, but it is still purchased by many due to its energizing, (surprisingly) refreshing feel.\nTruthfully, E3K had little to no motive creating such soda, yet they did it for the sake of making one, trying to reel in more customers by changing their style. In order for this to be achieved, they had to collaborate with another company in Nemet to make these. Presumably, said company regretted after seeing the backlash, yet still taking a cut of the profits, as who wouldn't want extra T$?\nThe verdict is that E3K should of stuck to making furniture, instead of crappy, bootleg drinks." }]
        ],
        3: [
        ["Espresso", { img: "images/tools/espresso.webp", stats: {
          "WEIGHT": "0.25"
        }, comment: "The sweet taste of coffee is a rare delicacy after the rebellion, as most cafes have been robbed blind and destroyed. Fortunately, some may still be found inside some abandoned shops. The reason several scavengers desire them is due to their effects. Their ability to greatly energize you and provide a strong motivation to keep you going is a great advantage. While the obvious downsides, being unable to sleep and possibly have insomnia, the cleanse of fatigue keeps you ready for anything.\nUnfortunately, their resource is limited, as you can only drink so much of it. Perhaps, you may use the machines from cafes to dispense more, but, eventually, they will run out as well. However, surely, there's more coffee lovers out there that'd keep a spare." }],
        ["VLTS Cola", { img: "images/tools/vlts-cola.webp", stats: {
          "WEIGHT": "0.25"
        }, comment: "One of the most known products of Violet's, made in collabration with the same company that helped E3K create colas, but the ironic part is that it's medicine and tastes way better than E3K's colas. People state that after drinking this, they feel much tougher, some even say invincible. I would say it's an overexaggeration, however, so best not to rely on this strange liquid saving you." }],
        ["\"Mono\" Key", { img: "images/tools/mono-key.webp", stats: {
          "WEIGHT": "0.25"
        }, comment: "A strange key, unsure what purpose it could serve. No clue about its origins either." }],
        ["Carter's Storage Key", { img: "images/tools/carter-s-storage-key.webp", stats: {
          "WEIGHT": "0.25"
        }, comment: "KEY TO cellar (In sewer" }],
        ["E3K Key", { img: "images/tools/e3k-key.webp", stats: {
          "WEIGHT": "0.25"
        }, comment: "A staff key that leads to the back room of the megastore. Except only it got used by a \"small\" group of rogue melee clan to store their prized goods. Makes you wonder why they chose to never use it." }],
        ["Maintenance Key", { img: "images/tools/maintenance-key.webp", stats: {
          "WEIGHT": "0.25"
        }, comment: "A key handled by a secret organization, their strength unknown to most. With how people act nowadays, I wouldn't be surprised if somebody tried to rush them without a plan in an attempt to figure out what this key does. I would be surprised if that works." }],
        ["Dynamite Trap", { img: "images/tools/dynamite-trap.webp", stats: {
          "WEIGHT": "0.75"
        }, comment: "A device divided in 3 parts: one being the dynamite itself, one being the wire that triggers the dynamite when someone interacts with it and one being some sort of anchor tool to keep it in place when prepared. Destructive tool that can easily kill a large amount of enemies. You might find that some people are more resistant against explosives. I guess they were just born to be stronger against them, kind of unfair if you ask me." }],
        ["SmartWatch", { img: "images/tools/smartwatch.webp", comment: "It's like a watch but smarter. Because it actually shows you even MORE time! Woow I love love love this watch!" }],
        ["VITAMIN FE-8C", { img: "images/tools/vitamin-fe-8c.webp", stats: {
          "WEIGHT": "0.25"
        }, comment: "Vitamins made for the purpose of helping you concentrate and clear your mind. Of course now instead of being used for helping people who need these due to any problems they could have, it's used for the purpose to killing others better. I don't think this is what Violet had in mind, but whatever." }],
        ["Attic Key", { img: "images/tools/attic-key.webp", stats: {
          "WEIGHT": "0.25"
        }, comment: "key to attic !" }],
        ["Mysterious Key", { img: "images/tools/mysterious-key.webp", stats: {
          "WEIGHT": "0.25"
        }, comment: "A strange key that Tony has ever since he started living here. Many people have questioned him about it but he vaguely answers. The clearest received was \"to the basement\", which makes no sense considering his house has no basement." }],
        ["Company Staff Key", { img: "images/tools/company-staff-key.webp", stats: {
          "WEIGHT": "0.25"
        }, comment: "Staff key used by the company's holder in order to access the basement." }],
        ["\"Mono\" Universal Key", { img: "images/tools/mono-universal-key.webp", stats: {
          "WEIGHT": "0.25"
        }, comment: "So that's what that one key was for. Confusing they'd pick the building that was owned by the same people who created the 'Scary Glass', but I guess configuring it to be their hideout is a good idea. Though, the mention of this being 'universal' implies that this isn't the only place where it could be used. Still no evidence that could lead to what this key is made out of, it doesn't resemble any other material known to most." }],
        ["Son Master Key", { img: "images/tools/son-master-key.webp", stats: {
          "WEIGHT": "0.25"
        }, comment: "A master key for all the rooms in --" }],
        ["Apartments Basement Key", { img: "images/tools/apartments-basement-key.webp", stats: {
          "WEIGHT": "0.25"
        }, comment: "It's strange that these Awesome Apartments do have a proper basement, as most of their designs don't include anything underground. You can take as example almost every building they've made, preferring to go higher than to go down. You could say this is a special case, as these apartments were necessary for the citizens of Frieden, not everyone can afford those tiny houses you see everywhere... somehow. But even with that pointed out, it's still illogical the making of this basement. The only purpose it really has is to house the power for the building, as there's no source on the outside. Many like to create tales about this basement, saying it was made for malicious reasons and being associated with many myths and legends. Some of the tenants themselves are afraid to go down there.\nOh the key itself? It's just a key. Not much to it." }],
        ["Citizen Storage Key", { img: "images/tools/citizen-storage-key.webp", stats: {
          "WEIGHT": "0.25"
        }, comment: "A key given to the Citizens for easy access to their storage unit, containing a diverse arsenal (most of the time). Difficult to get this key, considering you have to defeat someone trained with a weapon. It's not impossible since everyone has a gun nowadays, but you have to know how to use it properly. Or get lucky." }]
        ],
        4: [
        ["Advanced First Aid Kit (AFAK)", { img: "images/tools/advanced-first-aid-kit-afak.webp", stats: {
          "WEIGHT": "0.5"
        }, comment: "As the name implies, a much more developed variant of the First Aid Kit, however much scarce due how wanted it is by many. It has the original two items its original variant has, but includes a Syringe. This Syringe gives a large adrenaline boost once injected, making you run at 'Mach 10', as some people have described. Awesome." }],
        ["Grenade", { img: "images/tools/grenade.webp", stats: {
          "WEIGHT": "0.25"
        }, comment: "A classic Grenade, you'd typically find these from places with relations to the Military, but everyone wants one to cause destruction. The only type there is in this region is the High Explosive Grenades, no shrapnel here." }],
        ["ID CARD?", { img: "images/tools/id-card.webp", stats: {
          "WEIGHT": "0.25"
        }, comment: "A simple ID Card used to help the Rogue Citizen faction identify each other easier." }],
        ["Monolith Cola", { img: "images/tools/monolith-cola.webp", stats: {
          "WEIGHT": "0.25"
        }, comment: "A soda with bright red canister, alongside the iconic black rabbit as its mascot on the can. Nobody really knows who made this product up. It blew up several years ago when internet celebrity \"Adam Kjellberg\" decided to make a video on the unique soda, claiming that he had bought it off the dark web. The now deleted livestream of Adam's review would turn into a terrible incident as he stumble over sickly after drinking the soda. He would later update his fans with a community post that he's actually alive after the incident, but was diagnosed with stage 1 cancer that grew in his stomach. The man unfortunately passed away 10 years after, alongside the dark web getting shutdown shortly after the incident. Rumors says that this drink is still being sold around rural areas of the world, and that while it was gravely dangerous, some people have actually talked about how it could make people immortal and become god." }],
        ["DEFIBRILLATOR", { stats: {
          "WEIGHT": "0.5"
        }, comment: "A life saving instrument created by, the one and only, Violet Paxton, being a much more improved variant than a usual defibrillator. Its instructions are simple, as anyone can use this device in an emergency. Charges up and delivers a shock to the person, attempting to give them another chance at life. The reason it's better is due to the fact that its electrolytes and design use a special, experimental technology. Despite its possibility of being harmful, each case has proven the opposite, still continuing its usage.\nAn interesting element it has is that it can be connected to the user and detects when their body starts giving out. The defibrillator immediately discharges into the user, saving their life just in time. It's unclear why this was made apart of it, as it would seem unnecessary, because it's just supposed to be utilized by medics in order to save people.\nThe only drawback to this amazing device is that it must requires charges. These function similar to batteries, each charge burning out after one use. It can hold up to three charges inside, as they have lots of energy inside, giving it a large size. It's surprising that it can even fit three, as it barely seems like it's possible. Alas, with a bit of force, it works." }],
        ["Blacklight", { img: "images/tools/blacklight.webp", stats: {
          "WEIGHT": "0.25"
        }, comment: "A peculiar flashlight used by investigators or teenagers with a gnack for ghost hunting. The device uses invisible UV light to reveal hidden details like fluids, fingerprints and written passages." }],
        ["Jerrycan", { img: "images/tools/jerrycan.webp", stats: {
          "WEIGHT": "0.75"
        }, comment: "It's just a classic Jerrycan, for the purpose of storing gasoline. Unless you're dumb enough to shoot it, in which case it'll blow up in flames. Don't do that. As funny as it sounds, it's what caused thousands in damages once." }],
        ["Truck Keys", { img: "images/tools/truck-keys.webp", stats: {
          "WEIGHT": "0.25"
        }, comment: "Whos key is this?" }],
        ["PTA-Recovery Ampule", { img: "images/tools/pta-recovery-ampule.webp", hidden: true, special: true, stats: {
          "WEIGHT": "0.25"
        } }],
        ["Magnetic Core", { hidden: true, special: true }]
        ],
        5: [
        ["Specialized First Aid Kit (SFAK)", { img: "images/tools/specialized-first-aid-kit-sfak.webp", stats: {
          "WEIGHT": "1"
        }, comment: "A utility given to high class MCVE personnel, presumably, loaded with powerful tools to keep you alive. It's unclear as to why these were never given to the public, as their potential in saving lives would be greatly beneficial. Most staff doesn't even seem to utilize these a lot, so it's surprising as to why they keep them around. The only reason these are known by civilians is due to people snooping around and leaks from an unknown individual. Thank you IReallyHateTofuu23.\nOn the side of it, a note is plastered, reading: \"USE IN CASE OF BREACH\"." }]
        ],
        7: [
        ["Havoc Hotsauce", { img: "images/tools/havoc-hotsauce.webp", hidden: true, gold: true }],
        ["Still Water", { img: "images/tools/still-water.webp", hidden: true, gold: true, stats: {
          "WEIGHT": "3"
        }, comment: "Still Water usually refers to the phenomenon that is water filled with a bunch of parasites and brain eating amoebas. NOW, personally, I wouldn't drink whatever this is. So... maybe just don't." }]
        ],
        8: [
        ["Labubu", { img: "images/tools/labubu.webp", hidden: true, gold: true, stats: {
          "WEIGHT": "0.25"
        } }]
        ],
        15: [
        ["TOT's Storage Key", { img: "images/tools/tot-s-storage-key.webp", hidden: true, gold: true }]
        ]
      }
    },
    {
      name: "GEARS",
      tiers: {
        1: [
        ["Slim Vest", { img: "images/tools/slim-vest.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "TORSO WEAR",
          "DEFENSE INCREASE": "10%"
        }, comment: "A slim vest, nearly comparable to a jacket. It's not much but it'll probably help. Yeah, sorry, it doesn't have pockets." }],
        ["Skull", { img: "images/tools/skull.webp", picCredit: "wiki", special: true, stats: {
          "GEAR TYPE": "HELMET",
          "DEFENSE INCREASE": "6%"
        }, comment: "A human skull. Not very strong.. but quite durable as a basic armor for what it is. our anatomy are truly fascinating, huh?" }],
        ["Leather Boots", { img: "images/tools/leather-boots.webp", picCredit: "wiki", hidden: true, special: true, stats: {
          "GEAR TYPE": "LEG WEAR",
          "DEFENSE INCREASE": "5%"
        }, comment: "Old and worn down leather boots, It is somewhat comfy to wear.." }],
        ["Worker Vest", { img: "images/tools/worker-vest.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "TORSO WEAR",
          "DEFENSE INCREASE": "15%"
        }, comment: "Another piece of protection utilized for construction sites, it's tougher than most clothing so it could be some help. I wouldn't fully rely on it though. Also it looks ugly." }],
        ["Dark Sunglasses", { img: "images/tools/dark-sunglasses.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "FACE WEAR",
          "DEFENSE INCREASE": "1%"
        }, comment: "Glasses of Sun" }],
        ["Wicked Skull", { img: "images/tools/wicked-skull.webp", picCredit: "wiki", hidden: true, special: true, stats: {
          "GEAR TYPE": "HELMET"
        }, comment: "Fleshy skull. Just looking at it makes me feel uneasy." }],
        ["Skull Balaclava", { img: "images/tools/skull-balaclava.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "FACE WEAR",
          "DEFENSE INCREASE": "1%"
        }, comment: "" }],
        ["Orange Hard Hat", { img: "images/tools/orange-hard-hat.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "HELMET",
          "DEFENSE INCREASE": "10%"
        }, comment: "A construction hat, used for protection against any accidents that could harm people. However, it's no accident being shot at by someone or swung at with a weapon." }]
        ],
        2: [
        ["Crossbody Bag", { img: "images/tools/crossbody-bag.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "TORSO WEAR",
          "CARRY WEIGHT INCREASE": "2",
          "QUICK SLOT INCREASE": "1"
        }, comment: "You must be a real hoarder if you're wearing this. A lot of extra storage, extremely useful if you love having so many items that you may as well be a collector. Despite this upside, it serves no use in defending you against attacks. Deserved...?" }],
        ["Green Mask", { img: "images/tools/green-mask.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "FACE WEAR",
          "DEFENSE INCREASE": "1%"
        }, comment: "A strange accessory that made its appearance in The City out of nowhere. In a small store, it was sold by a Ken Earth. The customer was not aware of its peculiar existence, thinking it was just a cute accessory. Same person started having headaches, stomach aches and several other unlikable bodily experiences. When reported, Ken Earth did not know this. A whole lawsuit battle happened over this, eventually ending up in the hands of scientists. Experimented on, near nothing was discovered about it. On the last day of it being with them, the person who was wearing it got teleported somewhere unknown, alongside the mask. It's a miracle you found this. Or a curse." }],
        ["Ballistic Skull Mask", { img: "images/tools/ballistic-skull-mask.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "FACE WEAR",
          "DEFENSE INCREASE": "8%"
        }, comment: "" }],
        ["Designer Bag", { img: "images/tools/designer-bag.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "BACKPACK",
          "CARRY WEIGHT INCREASE": "1.5"
        }, comment: "A small but handy handbag for your trinkets or vanity! It's design allows for comfort and convenience for taking items out the handbag!" }],
        ["Beige Vest", { img: "images/tools/beige-vest.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "TORSO WEAR",
          "DEFENSE INCREASE": "15%",
          "CARRY WEIGHT INCREASE": "1"
        }, comment: "The most commonly utilized vest by civilians out there. It's not very rare and is a good starting equipment for anyone wandering this warzone. Gives some extra storage and some good protection. You will most likely throw this vest away quick though, it's not comfortable to wear sometimes and neither is it that good." }],
        ["Civilian Vest", { img: "images/tools/civilian-vest.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "TORSO WEAR",
          "DEFENSE INCREASE": "20%"
        }, comment: "The most common vest for proper protection, mostly used by Citizens due to its rarity and usefulness. It's not the best but it'll do in most situations." }],
        ["Hockey Mask", { img: "images/tools/hockey-mask.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "FACE WEAR",
          "DEFENSE INCREASE": "8%"
        }, comment: "" }],
        ["Balaclava Goggles", { img: "images/tools/balaclava-goggles.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "FACE WEAR",
          "DEFENSE INCREASE": "5%"
        }, comment: "Wearing this makes you look like you're apart of some sort of gang. Especially if you have a sharp weapon. It's not something very protective, but any extra layer helps to even slightly weaken the impact of damage." }],
        ["Comedy Mask", { img: "images/tools/comedy-mask.webp", picCredit: "wiki", special: true, stats: {
          "GEAR TYPE": "FACE WEAR",
          "DEFENSE INCREASE": "5%"
        }, comment: "A comedy mask, usually worn in theatre plays to represent joy and humor. It was often seen used in traditions of the Helens in the middle ages, where the townspeople will have a masquerade parties in many special occasions, ranging from festivals, birthday, coronation and funeral." }],
        ["Horned Skull", { img: "images/tools/horned-skull.webp", picCredit: "wiki", special: true, stats: {
          "GEAR TYPE": "HELMET",
          "DEFENSE INCREASE": "10%"
        }, comment: "Pristine and durable skull with horns. It's noticeably human in appearance, but we obviously do not have these.." }],
        ["Kevin", { img: "images/tools/kevin.webp", facts: ["UNDROPPABLE", "TAKES AWAY 1.5 CARRY WEIGHT"], carry: -1.5, stats: {
          "GEAR TYPE": "BACKPACK"
        }, comment: "WHO IS THIS ?" }]
        ],
        3: [
        ["Night Vision Goggles", { img: "images/tools/night-vision-goggles.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "FACE WEAR",
          "DEFENSE INCREASE": "1%"
        }, comment: "Night vision. I think it's self-explanatory. Sorry, you can't get rid of the ugly green tint." }],
        ["Tactical Pouch Vest", { img: "images/tools/tactical-pouch-vest.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "TORSO WEAR",
          "SHIELD DURABILITY": "25%",
          "DEFENSE INCREASE": "20%",
          "CARRY WEIGHT INCREASE": "1.5"
        }, comment: "Some call this a jack of all trades vest, giving you both extra storage for anything you've got and is better than a Civilian Vest. It's like a backpack and a vest in one! Strangely, some people prefer this over more defensive vests, I don't understand this. Perhaps they are just really good at dodging... bullets." }],
        ["Mining Helmet", { img: "images/tools/mining-helmet.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "HELMET",
          "DEFENSE INCREASE": "10%"
        }, comment: "Mining Helmet, this is a Mining Helmet. yeah this is a Mining Helmet" }],
        ["Knight Armour", { img: "images/tools/knight-armour.webp", picCredit: "wiki", hidden: true, special: true, stats: {
          "GEAR TYPE": "TORSO WEAR",
          "SHIELD DURABILITY": "30%",
          "DEFENSE INCREASE": "20%"
        }, comment: "" }],
        ["Backpack", { img: "images/tools/backpack.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "BACKPACK",
          "CARRY WEIGHT INCREASE": "2",
          "QUICK SLOT INCREASE": "1"
        }, comment: "A simple backpack to help you store more items when your pockets are full. It's very useful, I would never skip out on it." }],
        ["Assault Chest Rig", { img: "images/tools/assault-chest-rig.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "TORSO WEAR",
          "DEFENSE INCREASE": "6%",
          "CARRY WEIGHT INCREASE": "2"
        }, comment: "100% Rigged" }],
        ["BB Backpack", { img: "images/tools/bb-backpack.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "BACKPACK",
          "CARRY WEIGHT INCREASE": "4",
          "QUICK SLOT INCREASE": "2"
        }, comment: "During Benevolent Backpacks' terrible finanical situation, they decided to make a new backpack design. They were very known for being optimal and smart with their designs, so this had potential. Even if the idea was rather exaggerated, it did work. Many bought it this new variant, utilizing it for hiking purposes most of the time. This saved the company, after it had to sell many stores to save itself. Unfortunately, and logically, due to its size, it does slow you down. Not very easy walking with a big cabinet on your back is it? Although this was a common complaint, the design was never improved upon." }],
        ["Neo Steel Helmet", { img: "images/tools/neo-steel-helmet.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "HELMET",
          "SHIELD DURABILITY": "15%",
          "DEFENSE INCREASE": "15%"
        }, comment: "Visor specialized for protection of the head, much better than some old military helmet. Not many good defensive headwear exist nowadays, so this is very useful." }],
        ["Leg Holster", { img: "images/tools/leg-holster.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "LEG WEAR",
          "CARRY WEIGHT INCREASE": "0.5"
        }, comment: "A convenient garb equipped with a small bag on your leg. Alot of people uses it to carry their coins and small trinkets in Medieval times, however it was later developed into a gun holster in the Wild west." }],
        ["Knight Helmet", { img: "images/tools/knight-helmet.webp", picCredit: "wiki", hidden: true, special: true, stats: {
          "GEAR TYPE": "HELMET",
          "SHIELD DURABILITY": "10%",
          "DEFENSE INCREASE": "15%"
        }, comment: "Old helmet of a loyal knight. Really durable, made to withstand the force of many Medieval weaponries." }],
        ["Plate Carrier Vest", { img: "images/tools/plate-carrier-vest.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "TORSO WEAR",
          "SHIELD DURABILITY": "40%",
          "DEFENSE INCREASE": "30%",
          "CARRY WEIGHT INCREASE": "0.75"
        }, comment: "Good" }],
        ["Ballistic Vest", { img: "images/tools/ballistic-vest.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "TORSO WEAR",
          "SHIELD DURABILITY": "55%",
          "DEFENSE INCREASE": "35%"
        }, comment: "When enough plates of armor aren't enough to defend you, add more plates of armor. The Ballistic Vest is the strongest vest that was made available to the public, meant to fully protect you with all its power. Fortunately, it has proved, in many public experiments, accidental or not, that it fulfills this vision well. But it can only do so much..." }],
        ["Combat Visor", { img: "images/tools/combat-visor.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "HELMET",
          "DEFENSE INCREASE": "20%"
        }, comment: "Visor specialized for protection of the head, much better than some old military helmet. Not many good defensive headwear exist nowadays, so this is very useful." }],
        ["Welding Mask", { img: "images/tools/welding-mask.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "FACE WEAR",
          "SHIELD DURABILITY": "35%",
          "DEFENSE INCREASE": "20%"
        }, comment: "" }],
        ["M40 Gas Mask", { img: "images/tools/m40-gas-mask.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "FACE WEAR",
          "DEFENSE INCREASE": "12%"
        }, comment: "A gas mask, good for protecting you from any toxic smokes... if there were any. Not like the government is gonna start throwing smoke grenades or light up fires." }],
        ["CQCM Ballistic Mask", { img: "images/tools/cqcm-ballistic-mask.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "FACE WEAR",
          "SHIELD DURABILITY": "10%",
          "DEFENSE INCREASE": "9%"
        }, comment: "" }],
        ["Blue Mask", { img: "images/tools/blue-mask.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "FACE WEAR"
        }, comment: "" }]
        ],
        4: [
        ["Zone Special Mask", { img: "images/tools/zone-special-mask.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "FACE WEAR",
          "DEFENSE INCREASE": "10%"
        }, comment: "Hard to breath with this mask, but it's the strongest out there." }],
        ["Altyn Helmet", { img: "images/tools/altyn-helmet.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "HELMET",
          "SHIELD DURABILITY": "25%",
          "DEFENSE INCREASE": "15%"
        }, comment: "" }],
        ["Maska Helmet", { img: "images/tools/maska-helmet.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "HELMET",
          "SHIELD DURABILITY": "25%",
          "DEFENSE INCREASE": "20%",
          "SUPER SHIELD INCREASE": "1%"
        }, comment: "Maska helmet that provides heavy protection for your head." }],
        ["Anomalous Backpack", { img: "images/tools/anomalous-backpack.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "BACKPACK",
          "DEFENSE INCREASE": "2%",
          "CARRY WEIGHT INCREASE": "4",
          "QUICK SLOT INCREASE": "2"
        }, comment: "This backpack has so much extra space, it's actually insane. You could store so many products for a business, man. I wish I had this." }],
        ["Ballistic Helmet", { img: "images/tools/ballistic-helmet.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "HELMET",
          "SHIELD DURABILITY": "35%",
          "DEFENSE INCREASE": "30%"
        }, comment: "Ballistic Vest If It Was A Helmet" }],
        ["Korund-VM Body Armor", { img: "images/tools/korund-vm-body-armor.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "TORSO WEAR",
          "SHIELD DURABILITY": "80%",
          "DEFENSE INCREASE": "50%"
        }, comment: "" }],
        ["Ballistic-PRO Vest", { hidden: true }]
        ],
        5: [
        ["Bloodiron Amulet", { img: "images/tools/bloodiron-amulet.webp", picCredit: "wiki", special: true, stats: {
          "GEAR TYPE": "NeckGear",
          "SHIELD DURABILITY": "60%"
        }, comment: "Uh oh! Seems like this lacks an entry. Want to help? Feel free to write an entry for this item at AllTheBestInfo centre!" }],
        ["Lapis Amulet", { img: "images/tools/lapis-amulet.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "NeckGear"
        }, comment: "Uh oh! Seems like this lacks an entry. Want to help? Feel free to write an entry for this item at AllTheBestInfo centre!" }],
        ["MCVE Helmet", { img: "images/tools/mcve-helmet.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "HELMET",
          "DEFENSE INCREASE": "25%"
        }, comment: "Very experimental helmet, not meant to be utilized as of now but it's functional enough. Taking both enough space for a helmet and a mask, it gives some absurd advantages to the user. A lot of budget was put into its development, enhanced into perfecting its first power: ESP. Through newly discovered technology, the user can detect other people through walls. Think of it like a cheater in video games." }],
        ["Amethyst Amulet", { img: "images/tools/amethyst-amulet.webp", picCredit: "wiki", stats: {
          "GEAR TYPE": "NeckGear"
        }, comment: "Uh oh! Seems like this lacks an entry. Want to help? Feel free to write an entry for this item at AllTheBestInfo centre!" }],
        ["Emerald Amulet", { hidden: true, gold: true, stats: {
          "GEAR TYPE": "NeckGear"
        } }],
        ["Hood of Parker", { hidden: true, gold: true }]
        ],
        6: [
        ["Vanguard's Armor", { hidden: true, gold: true }],
        ["Demonic Skull", { hidden: true, special: true }]
        ],
        8: [
        ["OMEGA Suit", { img: "images/tools/omega-suit.webp", picCredit: "wiki", hidden: true, gold: true, stats: {
          "GEAR TYPE": "TORSO WEAR",
          "SHIELD DURABILITY": "75%",
          "DEFENSE INCREASE": "100%",
          "SUPER ARMOUR INCREASE": "25%",
          "CARRY WEIGHT INCREASE": "3",
          "QUICK SLOT INCREASE": "3"
        }, comment: "The legendary suit forged from all the 7 roguemelees. The compact suit is soft in fabric, but otherworldly strong somehow by a strange empowering forcefield." }]
        ]
      }
    },
    {
      name: "AMMO",
            tiers: {
        1: [
          ["20rnd TEC-9 Mag", { img: "images/ammo/20rnd-tec-9-mag.webp", stats: {
          "CAPACITY": "20 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": "9x19mm | 9x18mm Makarov",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["20rnd MICRO UZI Mag", { img: "images/ammo/20rnd-micro-uzi-mag.webp", stats: {
          "CAPACITY": "20 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "9x19mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["10rnd ZiP Mag", { img: "images/ammo/10rnd-zip-mag.webp", stats: {
          "CAPACITY": "10 rounds",
          "RELOAD TIME": "0.4s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": ".22lr"
          }, comment: "" }],
          ["10rnd AS-VAL Mag", { img: "images/ammo/10rnd-as-val-mag.webp", stats: {
          "CAPACITY": "10 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": "9x39mm"
          }, comment: "" }],
          ["17rnd SIG SAUER Mag", { img: "images/ammo/17rnd-sig-sauer-mag.webp", stats: {
          "CAPACITY": "17 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "9x19mm | .45ACP | .22lr | .357 SIG",
          "WEIGHT": "0.25"
          }, comment: "" }],
          "10rnd STANAG Mag",
          ["6rnd KEVIN Mag", { img: "images/ammo/6rnd-kevin-mag.webp", stats: {
          "CAPACITY": "6 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "9x18mm Makarov"
          }, comment: "" }],
          ["8rnd KEVIN Mag", { img: "images/ammo/8rnd-kevin-mag.webp", stats: {
          "CAPACITY": "8 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "9x18mm Makarov"
          }, comment: "" }],
          ["18rnd VP70 Mag", { img: "images/ammo/18rnd-vp70-mag.webp", stats: {
          "CAPACITY": "18 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "9x19mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["10rnd Kiparis Mag", { img: "images/ammo/10rnd-kiparis-mag.webp", stats: {
          "CAPACITY": "10 rounds",
          "RELOAD TIME": "0.5s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": "9x18mm Makarov"
          }, comment: "" }],
          ["50rnd M1928 Drum Mag", { img: "images/ammo/50rnd-m1928-drum-mag.webp", stats: {
          "CAPACITY": "50 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": ".45ACP",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["25rnd UMP45 Mag", { img: "images/ammo/25rnd-ump45-mag.webp", stats: {
          "CAPACITY": "25 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "2 per insertion",
          "AMMO TYPE": ".45ACP | .40 S&W",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["8rnd M1911 Mag", { img: "images/ammo/8rnd-m1911-mag.webp", stats: {
          "CAPACITY": "8 rounds",
          "RELOAD TIME": "0.5s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": ".45ACP | 10x25mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["40rnd GEPARD Mag", { img: "images/ammo/40rnd-gepard-mag.webp", stats: {
          "CAPACITY": "40 rounds",
          "RELOAD TIME": "1.25s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": "9x18mm Makarov | 9x19mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["10rnd SKORPION Mag", { img: "images/ammo/10rnd-skorpion-mag.webp", stats: {
          "CAPACITY": "10 rounds",
          "RELOAD TIME": "0.5s",
          "LOAD AMOUNT": "4 per insertion",
          "AMMO TYPE": ".32 ACP | 9x19mm | 9x18mm Makarov",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["15rnd H&K USP Mag", { img: "images/ammo/15rnd-handk-usp-mag.webp", stats: {
          "CAPACITY": "15 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": ".45ACP | .40 S&W | .357 SIG | 9x19mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["20rnd M16 Mag", { img: "images/ammo/20rnd-m16-mag.webp", stats: {
          "CAPACITY": "20 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "2 per insertion",
          "AMMO TYPE": "5.56x45mm NATO | 7.62x39mm | 5.56x45mm NATO (Special) | .300 Blackout | 5.45x39mm | 7.62x51mm NATO | 9x39mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["19rnd Glock Mag", { img: "images/ammo/19rnd-glock-mag.webp", stats: {
          "CAPACITY": "19 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "9x19mm | .45ACP | 10x25mm | .40 S&W | .357 SIG | .22lr | 7.62x25mm Tokarev",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["20rnd P345 Mag", { img: "images/ammo/20rnd-p345-mag.webp", stats: {
          "CAPACITY": "20 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": ".45ACP",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["11rnd SIG SAUER Mag", { img: "images/ammo/11rnd-sig-sauer-mag.webp", stats: {
          "CAPACITY": "11 rounds",
          "RELOAD TIME": "0.5s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "9x19mm | .45ACP | .22lr | .357 SIG",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["20rnd MP9 Mag", { img: "images/ammo/20rnd-mp9-mag.webp", stats: {
          "CAPACITY": "20 rounds",
          "RELOAD TIME": "0.5s",
          "LOAD AMOUNT": "2 per insertion",
          "AMMO TYPE": "9x19mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["10rnd Makarov Mag", { img: "images/ammo/10rnd-makarov-mag.webp", stats: {
          "CAPACITY": "10 rounds",
          "RELOAD TIME": "0.5s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": "9x18mm Makarov",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["20rnd MP5K Mag", { img: "images/ammo/20rnd-mp5k-mag.webp", stats: {
          "CAPACITY": "20 rounds",
          "RELOAD TIME": "0.5s",
          "LOAD AMOUNT": "2 per insertion",
          "AMMO TYPE": "9x19mm | 10x25mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["17rnd Glock Mag", { img: "images/ammo/17rnd-glock-mag.webp", stats: {
          "CAPACITY": "17 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "9x19mm | .45ACP | 10x25mm | .40 S&W | .357 SIG | .22lr | 7.62x25mm Tokarev",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["15rnd M1911 Mag", { img: "images/ammo/15rnd-m1911-mag.webp", stats: {
          "CAPACITY": "15 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": ".45ACP | 10x25mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["K1 Mag", { img: "images/ammo/k1-mag.webp", stats: {
          "CAPACITY": "30 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "5.56x45mm NATO | 7.62x39mm | 5.56x45mm NATO (Special) | .300 Blackout | 5.45x39mm | 7.62x51mm NATO | 9x39mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["17rnd Beretta Mag", { img: "images/ammo/17rnd-beretta-mag.webp", stats: {
          "CAPACITY": "17 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "2 per insertion",
          "AMMO TYPE": "9x19mm | .45ACP | .22lr | 10x25mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["30rnd M1928 Mag", { img: "images/ammo/30rnd-m1928-mag.webp", stats: {
          "CAPACITY": "30 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": ".45ACP",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["20rnd Kiparis Mag", { img: "images/ammo/20rnd-kiparis-mag.webp", stats: {
          "CAPACITY": "20 rounds",
          "RELOAD TIME": "0.7s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": "9x18mm Makarov",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["8rnd Makarov Mag", { img: "images/ammo/8rnd-makarov-mag.webp", stats: {
          "CAPACITY": "8 rounds",
          "RELOAD TIME": "0.5s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": "9x18mm Makarov",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["7rnd M45A1 Mag", { img: "images/ammo/7rnd-m45a1-mag.webp", stats: {
          "CAPACITY": "7 rounds",
          "RELOAD TIME": "0.5s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": ".45ACP | 10x25mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["10rnd 9A-91 Mag", { img: "images/ammo/10rnd-9a-91-mag.webp", stats: {
          "CAPACITY": "10 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": "9x39mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["10rnd ADV Mag", { "gold": true, img: "images/ammo/10rnd-adv-mag.webp", stats: {
          "CAPACITY": "10 rounds",
          "RELOAD TIME": "0.5s",
          "LOAD AMOUNT": "2 per insertion",
          "AMMO TYPE": "8x25mm | .50 BC",
          "WEIGHT": "0.25"
          }, comment: "" }]
        ],
        2: [
          ["30rnd TEC-9 Mag", { img: "images/ammo/30rnd-tec-9-mag.webp", stats: {
          "CAPACITY": "30 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": "9x19mm | 9x18mm Makarov",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["10rnd TEC-9 Mag", { img: "images/ammo/10rnd-tec-9-mag.webp", stats: {
          "CAPACITY": "10 rounds",
          "RELOAD TIME": "0.5s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": "9x19mm | 9x18mm Makarov",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["30rnd AR10 GEN M3 Mag", { img: "images/ammo/30rnd-ar10-gen-m3-mag.webp", stats: {
          "CAPACITY": "30 rounds",
          "RELOAD TIME": "1.25s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "7.62x51mm NATO | 6.8x51mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["20rnd AR10 GEN M3 Mag", { img: "images/ammo/20rnd-ar10-gen-m3-mag.webp", stats: {
          "CAPACITY": "20 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "7.62x51mm NATO | 6.8x51mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["6rnd Speed Loader", { img: "images/ammo/6rnd-speed-loader.webp", stats: {
          "CAPACITY": "6 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": ".357",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["30rnd MP5 Mag", { img: "images/ammo/30rnd-mp5-mag.webp", stats: {
          "CAPACITY": "30 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "9x19mm | 10x25mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["40rnd APS Mag", { img: "images/ammo/40rnd-aps-mag.webp", stats: {
          "CAPACITY": "40 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": "9x18mm Makarov",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["20rnd APS Mag", { img: "images/ammo/20rnd-aps-mag.webp", stats: {
          "CAPACITY": "20 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": "9x18mm Makarov",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["7rnd Deagle Mag", { img: "images/ammo/7rnd-deagle-mag.webp", stats: {
          "CAPACITY": "7 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": ".50AE | .357 | .44",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["30rnd Kiparis Mag", { img: "images/ammo/30rnd-kiparis-mag.webp", stats: {
          "CAPACITY": "30 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": "9x18mm Makarov",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["20rnd SVT-40 Mag", { img: "images/ammo/20rnd-svt-40-mag.webp", stats: {
          "CAPACITY": "20 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "7.62x54mmR",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["10rnd SVT-40 Mag", { img: "images/ammo/10rnd-svt-40-mag.webp", stats: {
          "CAPACITY": "10 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "7.62x54mmR",
          "WEIGHT": "0.25"
          }, comment: "" }],
          "10rnd ASh-12.7 Mag",
          ["10rnd SV98 Mag", { img: "images/ammo/10rnd-sv98-mag.webp", stats: {
          "CAPACITY": "10 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "7.62x54mmR",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["35rnd G36E Mag", { img: "images/ammo/35rnd-g36e-mag.webp", stats: {
          "CAPACITY": "35 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "5.56x45mm NATO | .22lr",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["30rnd AK74U Mag", { img: "images/ammo/30rnd-ak74u-mag.webp", stats: {
          "CAPACITY": "30 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "5.45x39mm | 7.62x39mm | 5.56x45mm NATO",
          "WEIGHT": "0.25"
          }, comment: "" }],
          "20rnd 9A-91 Mag",
          ["30rnd AK Mag", { img: "images/ammo/30rnd-ak-mag.webp", stats: {
          "CAPACITY": "30 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "5.45x39mm | 7.62x39mm | 5.56x45mm NATO",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["30rnd FAMAS G2 Mag", { img: "images/ammo/30rnd-famas-g2-mag.webp", stats: {
          "CAPACITY": "30 rounds",
          "RELOAD TIME": "1.25s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "5.56x45mm NATO | 7.62x39mm | 5.56x45mm NATO (Special) | .300 Blackout | 5.45x39mm | 7.62x51mm NATO | 9x39mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["35rnd MPX Mag", { img: "images/ammo/35rnd-mpx-mag.webp", stats: {
          "CAPACITY": "35 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "3 per insertion",
          "AMMO TYPE": "9x19mm | .45ACP",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["20rnd SKORPION Mag", { img: "images/ammo/20rnd-skorpion-mag.webp", stats: {
          "CAPACITY": "20 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": ".32 ACP | 9x19mm | 9x18mm Makarov",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["30rnd G11 Mag", { img: "images/ammo/30rnd-g11-mag.webp", stats: {
          "CAPACITY": "30 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "4.73x33mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["11rnd R700 Mag", { img: "images/ammo/11rnd-r700-mag.webp", stats: {
          "CAPACITY": "11 rounds",
          "RELOAD TIME": "1.25s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": ".308 | 7.62x51mm NATO",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["20rnd FIVE-SEVEN Mag", { img: "images/ammo/20rnd-five-seven-mag.webp", stats: {
          "CAPACITY": "20 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "2 per insertion",
          "AMMO TYPE": "5.7x28mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["10rnd Saiga-12 Mag", { img: "images/ammo/10rnd-saiga-12-mag.webp", stats: {
          "CAPACITY": "10 rounds",
          "RELOAD TIME": "1.25s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": "12/70",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["30rnd AK74 Mag", { img: "images/ammo/30rnd-ak74-mag.webp", stats: {
          "CAPACITY": "30 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "5.45x39mm | 7.62x39mm | 5.56x45mm NATO",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["12rnd Saiga-12 Mag", { img: "images/ammo/12rnd-saiga-12-mag.webp", stats: {
          "CAPACITY": "12 rounds",
          "RELOAD TIME": "1.2s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": "12/70",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["25rnd MICRO UZI Mag", { img: "images/ammo/25rnd-micro-uzi-mag.webp", stats: {
          "CAPACITY": "25 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "9x19mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["10rnd Vepr-410 Mag", { img: "images/ammo/10rnd-vepr-410-mag.webp", stats: {
          "CAPACITY": "10 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": ".410",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["7rnd Automag", { img: "images/ammo/7rnd-automag.webp", stats: {
          "CAPACITY": "7 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "2 per insertion",
          "AMMO TYPE": ".44 AMP",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["20rnd Vepr-410 Mag", { img: "images/ammo/20rnd-vepr-410-mag.webp", stats: {
          "CAPACITY": "20 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": ".410",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["180rnd AMR-180 Mag", { img: "images/ammo/180rnd-amr-180-mag.webp", stats: {
          "CAPACITY": "180 rounds",
          "RELOAD TIME": "0.9s",
          "LOAD AMOUNT": "2 per insertion",
          "AMMO TYPE": ".22lr",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["22rnd ZiP Mag", { img: "images/ammo/22rnd-zip-mag.webp", stats: {
          "CAPACITY": "22 rounds",
          "RELOAD TIME": "0.6s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": ".22lr"
          }, comment: "" }],
          ["30rnd MPX Mag", { img: "images/ammo/30rnd-mpx-mag.webp", stats: {
          "CAPACITY": "30 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "3 per insertion",
          "AMMO TYPE": "9x19mm | .45ACP",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["27rnd PERNACH Mag", { img: "images/ammo/27rnd-pernach-mag.webp", stats: {
          "CAPACITY": "27 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "9x18mm Makarov",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["30rnd AR15 Mag", { img: "images/ammo/30rnd-ar15-mag.webp", stats: {
          "CAPACITY": "30 rounds",
          "RELOAD TIME": "1.25s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "5.56x45mm NATO | 7.62x39mm | 5.56x45mm NATO (Special) | .300 Blackout | 5.45x39mm | 7.62x51mm NATO | 9x39mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["20rnd AR10 LANCER Mag", { img: "images/ammo/20rnd-ar10-lancer-mag.webp", stats: {
          "CAPACITY": "20 rounds",
          "RELOAD TIME": "0.5s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": "7.62x51mm NATO | 6.8x51mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["20rnd AS-VAL Mag", { img: "images/ammo/20rnd-as-val-mag.webp", stats: {
          "CAPACITY": "20 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": "9x39mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          "20rnd ProMag OP-SKS Mag",
          ["30rnd MP9 Mag", { img: "images/ammo/30rnd-mp9-mag.webp", stats: {
          "CAPACITY": "30 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "9x19mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["32rnd STEN Mag", { img: "images/ammo/32rnd-sten-mag.webp", stats: {
          "CAPACITY": "32 rounds",
          "RELOAD TIME": "1.3s",
          "LOAD AMOUNT": "3 per insertion",
          "AMMO TYPE": "9x19mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["20rnd M14 EBR Mag", { img: "images/ammo/20rnd-m14-ebr-mag.webp", stats: {
          "CAPACITY": "20 rounds",
          "RELOAD TIME": "1.25s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "7.62x51mm NATO",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["33rnd Beretta Mag", { img: "images/ammo/33rnd-beretta-mag.webp", stats: {
          "CAPACITY": "33 rounds",
          "RELOAD TIME": "1.25s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "9x19mm | .45ACP | .22lr | 10x25mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["11rnd Deagle Mag", { img: "images/ammo/11rnd-deagle-mag.webp", stats: {
          "CAPACITY": "11 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": ".50AE | .357 | .44",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["10rnd SVD Mag", { img: "images/ammo/10rnd-svd-mag.webp", stats: {
          "CAPACITY": "10 rounds",
          "RELOAD TIME": "1.3s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": "7.62x54mmR",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["5rnd MAG-7 Mag", { img: "images/ammo/5rnd-mag-7-mag.webp", stats: {
          "CAPACITY": "5 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": "12/70",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["15rnd ADV Mag", { "gold": true, img: "images/ammo/15rnd-adv-mag.webp", stats: {
          "CAPACITY": "15 rounds",
          "RELOAD TIME": "0.5s",
          "LOAD AMOUNT": "2 per insertion",
          "AMMO TYPE": "8x25mm | .50 BC",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["30rnd G36C Mag", { img: "images/ammo/30rnd-g36c-mag.webp", stats: {
          "CAPACITY": "30 rounds",
          "RELOAD TIME": "1.25s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "5.56x45mm NATO | .22lr",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["30rnd MP7A1 Mag", { img: "images/ammo/30rnd-mp7a1-mag.webp", stats: {
          "CAPACITY": "30 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "4.6x30mm | 9x19mm | .45ACP | .40 S&W",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["30rnd AUG Mag", { img: "images/ammo/30rnd-aug-mag.webp", stats: {
          "CAPACITY": "30 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "5.56x45mm NATO",
          "WEIGHT": "0.25"
          }, comment: "" }],
          "100rnd KEVIN Mag",
          "20rnd SVD Mag",
          "72rnd TEC-9 Drum Mag"
        ],
        3: [
          ["14rnd AMT Mag", { img: "images/ammo/14rnd-amt-mag.webp", stats: {
          "CAPACITY": "14 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": ".45ACP",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["42rnd AUG Mag", { img: "images/ammo/42rnd-aug-mag.webp", stats: {
          "CAPACITY": "42 rounds",
          "RELOAD TIME": "1.4s",
          "LOAD AMOUNT": "3 per insertion",
          "AMMO TYPE": "5.56x45mm NATO",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["30rnd AS-VAL Mag", { img: "images/ammo/30rnd-as-val-mag.webp", stats: {
          "CAPACITY": "30 rounds",
          "RELOAD TIME": "1.25s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": "9x39mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["30rnd Uzi Mag", { img: "images/ammo/30rnd-uzi-mag.webp", stats: {
          "CAPACITY": "30 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": ".22lr | .45ACP | 9x19mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["30rnd AR15-FastMag", { img: "images/ammo/30rnd-ar15-fastmag.webp", stats: {
          "CAPACITY": "30 rounds",
          "RELOAD TIME": "0.5s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "5.56x45mm NATO | 7.62x39mm | 5.56x45mm NATO (Special) | .300 Blackout | 5.45x39mm | 7.62x51mm NATO | 9x39mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["8rnd P345 Mag", { img: "images/ammo/8rnd-p345-mag.webp", stats: {
          "CAPACITY": "8 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": ".45ACP",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["45rnd RPK Mag", { img: "images/ammo/45rnd-rpk-mag.webp", stats: {
          "CAPACITY": "45 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "5.45x39mm | 7.62x39mm | 9x39mm | 5.56x45mm NATO",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["60rnd Stanag Drum Mag", { img: "images/ammo/60rnd-stanag-drum-mag.webp", stats: {
          "CAPACITY": "60 rounds",
          "RELOAD TIME": "1.25s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "5.56x45mm NATO | 7.62x39mm | 5.56x45mm NATO (Special) | .300 Blackout | 5.45x39mm | 7.62x51mm NATO | 9x39mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["32rnd SKORPION Mag", { img: "images/ammo/32rnd-skorpion-mag.webp", stats: {
          "CAPACITY": "32 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "2 per insertion",
          "AMMO TYPE": ".32 ACP | 9x19mm | 9x18mm Makarov",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["32rnd ProMag P250 Mag", { img: "images/ammo/32rnd-promag-p250-mag.webp", stats: {
          "CAPACITY": "32 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "9x19mm | .45ACP | .22lr | .357 SIG",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["35rnd PP-19-01 Vityaz Mag", { img: "images/ammo/35rnd-pp-19-01-vityaz-mag.webp", stats: {
          "CAPACITY": "35 rounds",
          "RELOAD TIME": "0.5s",
          "LOAD AMOUNT": "4 per insertion",
          "AMMO TYPE": "9x19mm | 7.62x25mm Tokarev",
          "WEIGHT": "0.25"
          }, comment: "" }],
          "20rnd ASh-12.7 Mag",
          ["47rnd DP-28 Mag", { img: "images/ammo/47rnd-dp-28-mag.webp", stats: {
          "CAPACITY": "47 rounds",
          "RELOAD TIME": "1.5s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": "7.62x54mmR",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["40rnd FAST-Glock Mag", { img: "images/ammo/40rnd-fast-glock-mag.webp", stats: {
          "CAPACITY": "40 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "9x19mm | .45ACP | 10x25mm | .40 S&W | .357 SIG | .22lr | 7.62x25mm Tokarev",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["40rnd AK Mag", { img: "images/ammo/40rnd-ak-mag.webp", stats: {
          "CAPACITY": "40 rounds",
          "RELOAD TIME": "1.2s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "5.45x39mm | 7.62x39mm | 5.56x45mm NATO",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["30rnd GEN M3 STANAG", { img: "images/ammo/30rnd-gen-m3-stanag.webp", stats: {
          "CAPACITY": "30 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "2 per insertion",
          "AMMO TYPE": "5.56x45mm NATO | 7.62x39mm | 5.56x45mm NATO (Special) | .300 Blackout | 5.45x39mm | 7.62x51mm NATO | 9x39mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["5rnd Automag V", { img: "images/ammo/5rnd-automag-v.webp", stats: {
          "CAPACITY": "5 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": ".50AE",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["16rnd SRM Mag", { img: "images/ammo/16rnd-srm-mag.webp", stats: {
          "CAPACITY": "4 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": "12/70",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["14rnd Automag", { img: "images/ammo/14rnd-automag.webp", stats: {
          "CAPACITY": "14 rounds",
          "RELOAD TIME": "1.5s",
          "LOAD AMOUNT": "2 per insertion",
          "AMMO TYPE": ".44 AMP",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["33rnd Glock Mag", { img: "images/ammo/33rnd-glock-mag.webp", stats: {
          "CAPACITY": "33 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "9x19mm | .45ACP | 10x25mm | .40 S&W | .357 SIG | .22lr | 7.62x25mm Tokarev",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["40rnd UMP45 Mag", { img: "images/ammo/40rnd-ump45-mag.webp", stats: {
          "CAPACITY": "40 rounds",
          "RELOAD TIME": "1.2s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": ".45ACP | .40 S&W",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["64rnd Bizon Mag", { img: "images/ammo/64rnd-bizon-mag.webp", stats: {
          "CAPACITY": "64 rounds",
          "RELOAD TIME": "1.75s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": "9x18mm Makarov",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["8rnd AA12 Mag", { img: "images/ammo/8rnd-aa12-mag.webp", stats: {
          "CAPACITY": "8 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "12/70",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["50rnd Spectre M4 Mag", { img: "images/ammo/50rnd-spectre-m4-mag.webp", stats: {
          "CAPACITY": "50 rounds",
          "RELOAD TIME": "1.3s",
          "LOAD AMOUNT": "2 per insertion",
          "AMMO TYPE": "9x19mm | .45ACP",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["25rnd Galil ARM Mag", { img: "images/ammo/25rnd-galil-arm-mag.webp", stats: {
          "CAPACITY": "25 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "7.62x51mm NATO",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["71rnd PPsh Mag", { img: "images/ammo/71rnd-ppsh-mag.webp", stats: {
          "CAPACITY": "71 rounds",
          "RELOAD TIME": "1.5s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "7.62x25mm Tokarev",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["40rnd Vepr-410 Drum Mag", { img: "images/ammo/40rnd-vepr-410-drum-mag.webp", stats: {
          "CAPACITY": "40 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": ".410",
          "WEIGHT": "0.5"
          }, comment: "" }],
          ["100rnd MG4 Mag", { img: "images/ammo/100rnd-mg4-mag.webp", stats: {
          "CAPACITY": "100 rounds",
          "RELOAD TIME": "1.5s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": "5.56x45mm NATO",
          "WEIGHT": "1"
          }, comment: "" }],
          ["20rnd R700 Mag", { img: "images/ammo/20rnd-r700-mag.webp", stats: {
          "CAPACITY": "20 rounds",
          "RELOAD TIME": "1.25s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": ".308 | 7.62x51mm NATO",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["33rnd H&K USP Mag", { img: "images/ammo/33rnd-handk-usp-mag.webp", stats: {
          "CAPACITY": "33 rounds",
          "RELOAD TIME": "1.25s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": ".45ACP | .40 S&W | .357 SIG | 9x19mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["30rnd CX4 Storm Mag", { img: "images/ammo/30rnd-cx4-storm-mag.webp", stats: {
          "CAPACITY": "30 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "9x19mm | .40 S&W | .45ACP",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["15rnd ADV Fast-Mag", { "gold": true, img: "images/ammo/15rnd-adv-fast-mag.webp", stats: {
          "CAPACITY": "15 rounds",
          "RELOAD TIME": "0.5s",
          "LOAD AMOUNT": "3 per insertion",
          "AMMO TYPE": "8x25mm | .50 BC",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["40rnd MP7A1 Mag", { img: "images/ammo/40rnd-mp7a1-mag.webp", stats: {
          "CAPACITY": "40 rounds",
          "RELOAD TIME": "1.2s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "4.6x30mm | 9x19mm | .45ACP | .40 S&W",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["45rnd MP9 Mag", { img: "images/ammo/45rnd-mp9-mag.webp", stats: {
          "CAPACITY": "45 rounds",
          "RELOAD TIME": "1.25s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "9x19mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          "40rnd AR10 GEN M3 Mag",
          "40rnd MICRO UZI Mag",
          "65rnd P90 Mag",
          ["25rnd Kriss Mag", { img: "images/ammo/25rnd-kriss-mag.webp", stats: {
          "CAPACITY": "25 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "4 per insertion",
          "AMMO TYPE": "9x19mm | .45ACP | 10x25mm | .40 S&W | .357 SIG | .22lr | 7.62x25mm Tokarev",
          "WEIGHT": "0.25"
          }, comment: "" }],
          "20rnd Deagle Mag"
        ],
        4: [
          ["100rnd PKM Mag", { img: "images/ammo/100rnd-pkm-mag.webp", stats: {
          "CAPACITY": "100 rounds",
          "RELOAD TIME": "1.5s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "7.62x54mmR",
          "WEIGHT": "0.5"
          }, comment: "" }],
          ["5rnd M82A1 .50 BMG Mag", { img: "images/ammo/5rnd-m82a1-50-bmg-mag.webp", stats: {
          "CAPACITY": "5 rounds",
          "RELOAD TIME": "2s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": ".50 BMG",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["50rnd ProMag P250 Mag", { img: "images/ammo/50rnd-promag-p250-mag.webp", stats: {
          "CAPACITY": "50 rounds",
          "RELOAD TIME": "1.5s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "9x19mm | .45ACP | .22lr | .357 SIG",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["50rnd ProMag FIVE-SEVEN Mag", { img: "images/ammo/50rnd-promag-five-seven-mag.webp", stats: {
          "CAPACITY": "50 rounds",
          "RELOAD TIME": "1.5s",
          "LOAD AMOUNT": "2 per insertion",
          "AMMO TYPE": "5.7x28mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["80rnd Glock Mag", { img: "images/ammo/80rnd-glock-mag.webp", stats: {
          "CAPACITY": "80 rounds",
          "RELOAD TIME": "1.25s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": "9x19mm | .45ACP | 10x25mm | .40 S&W | .357 SIG | .22lr | 7.62x25mm Tokarev",
          "WEIGHT": "0.75"
          }, comment: "" }],
          ["50rnd CX4 Storm Mag", { img: "images/ammo/50rnd-cx4-storm-mag.webp", stats: {
          "CAPACITY": "50 rounds",
          "RELOAD TIME": "1.5s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "9x19mm | .40 S&W | .45ACP",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["80rnd AUG Mag", { img: "images/ammo/80rnd-aug-mag.webp", stats: {
          "CAPACITY": "80 rounds",
          "RELOAD TIME": "2.2s",
          "LOAD AMOUNT": "4 per insertion",
          "AMMO TYPE": "5.56x45mm NATO",
          "WEIGHT": "0.5"
          }, comment: "" }],
          ["50rnd MPX Mag", { img: "images/ammo/50rnd-mpx-mag.webp", stats: {
          "CAPACITY": "50 rounds",
          "RELOAD TIME": "1.5s",
          "LOAD AMOUNT": "3 per insertion",
          "AMMO TYPE": "9x19mm | .45ACP",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["150rnd M249 Mag", { img: "images/ammo/150rnd-m249-mag.webp", stats: {
          "CAPACITY": "150 rounds",
          "RELOAD TIME": "2.5s",
          "LOAD AMOUNT": "9 per insertion",
          "AMMO TYPE": "5.56x45mm NATO",
          "WEIGHT": "1"
          }, comment: "" }],
          ["50rnd P90 Mag", { img: "images/ammo/50rnd-p90-mag.webp", stats: {
          "CAPACITY": "50 rounds",
          "RELOAD TIME": "1.25s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": "5.7x28mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["40rnd M14 EBR Mag", { img: "images/ammo/40rnd-m14-ebr-mag.webp", stats: {
          "CAPACITY": "40 rounds",
          "RELOAD TIME": "1.2s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "7.62x51mm NATO",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["72rnd Uzi Mag", { img: "images/ammo/72rnd-uzi-mag.webp", stats: {
          "CAPACITY": "72 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": ".22lr | .45ACP | 9x19mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["150rnd NEGEV Mag", { img: "images/ammo/150rnd-negev-mag.webp", stats: {
          "CAPACITY": "150 rounds",
          "RELOAD TIME": "1.5s",
          "LOAD AMOUNT": "2 per insertion",
          "AMMO TYPE": "5.56x45mm NATO",
          "WEIGHT": "1.25"
          }, comment: "" }],
          ["20rnd AA12 Mag", { img: "images/ammo/20rnd-aa12-mag.webp", stats: {
          "CAPACITY": "20 rounds",
          "RELOAD TIME": "1.5s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "12/70",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["20rnd Saiga-12 ProMag", { img: "images/ammo/20rnd-saiga-12-promag.webp", stats: {
          "CAPACITY": "20 rounds",
          "RELOAD TIME": "2.3s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": "12/70",
          "WEIGHT": "0.5"
          }, comment: "" }],
          ["100rnd Beta C-Mag", { img: "images/ammo/100rnd-beta-c-mag.webp", stats: {
          "CAPACITY": "100 rounds",
          "RELOAD TIME": "2s",
          "LOAD AMOUNT": "2 per insertion",
          "AMMO TYPE": "5.56x45mm NATO | 7.62x39mm | 5.56x45mm NATO (Special) | .300 Blackout | 5.45x39mm | 7.62x51mm NATO | 9x39mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          "50rnd MP5 Mag",
          "100rnd PKP Mag",
          "82rnd ZiP Mag",
          "92rnd CX4 Storm Mag",
          "73rnd M14 EBR Mag",
          "32rnd AA12 Mag",
          "73rnd ProMag Drum"
        ],
        5: [
          ["12rnd AW Mag", { img: "images/ammo/12rnd-aw-mag.webp", stats: {
          "CAPACITY": "12 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "7.62x51mm NATO",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["5rnd DVL-10 Mag", { img: "images/ammo/5rnd-dvl-10-mag.webp", stats: {
          "CAPACITY": "5 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "7.62x51mm NATO",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["55rnd PP-19-01 Vityaz Mag", { img: "images/ammo/55rnd-pp-19-01-vityaz-mag.webp", stats: {
          "CAPACITY": "55 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "4 per insertion",
          "AMMO TYPE": "9x19mm | 7.62x25mm Tokarev",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["20rnd FN FAL Mag", { img: "images/ammo/20rnd-fn-fal-mag.webp", stats: {
          "CAPACITY": "20 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": "7.62x51mm NATO",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["30rnd Augmented Uzi Mag", { "special": true, img: "images/ammo/30rnd-augmented-uzi-mag.webp", stats: {
          "CAPACITY": "30 rounds",
          "RELOAD TIME": "1s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": ".45ACP | .40 S&W | 10x25mm",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["10rnd AW Mag", { img: "images/ammo/10rnd-aw-mag.webp", stats: {
          "CAPACITY": "10 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "7.62x51mm NATO",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["20rnd SCAR-H Mag", { img: "images/ammo/20rnd-scar-h-mag.webp", stats: {
          "CAPACITY": "20 rounds",
          "RELOAD TIME": "1.5s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": "7.62x51mm NATO",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["10rnd DVL-10 Mag", { img: "images/ammo/10rnd-dvl-10-mag.webp", stats: {
          "CAPACITY": "10 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "7.62x51mm NATO",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["45rnd CZ SKORPION Mag", { img: "images/ammo/45rnd-cz-skorpion-mag.webp", stats: {
          "CAPACITY": "45 rounds",
          "RELOAD TIME": "0.5s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": "9x19mm | .22lr",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["80rnd CZ SKORPION Mag", { img: "images/ammo/80rnd-cz-skorpion-mag.webp", stats: {
          "CAPACITY": "80 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "9x19mm | .22lr",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["30rnd FN FAL Mag", { img: "images/ammo/30rnd-fn-fal-mag.webp", stats: {
          "CAPACITY": "30 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": "7.62x51mm NATO",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["20rnd PSG-1 Mag", { img: "images/ammo/20rnd-psg-1-mag.webp", stats: {
          "CAPACITY": "20 rounds",
          "RELOAD TIME": "0.75s",
          "LOAD AMOUNT": "1 per insertion",
          "AMMO TYPE": "7.62x51mm NATO",
          "WEIGHT": "0.25"
          }, comment: "" }],
          ["10rnd M82A1 .50 BMG Mag", { img: "images/ammo/10rnd-m82a1-50-bmg-mag.webp", stats: {
          "CAPACITY": "10 rounds",
          "RELOAD TIME": "2s",
          "LOAD AMOUNT": "0 per insertion",
          "AMMO TYPE": ".50 BMG",
          "WEIGHT": "0.25"
          }, comment: "" }]
        ]
      }
    }
  ],

  biography: [
    { name: "Scavengers", color: "#f3c98b", bg: "#2a1d0e", entries: [
      Object.assign(G("Miners", [
        P("Drill Gal", { Health: 145, Speed: 0.9, Defense: 15 },
          { "Pre-Aim": 150, Strength: "0.5x", "Aim Time Multiplier": "1.25x", "Reload Speed Multiplier": "2x", "Aim Slowdown": "2.5x" },
          [W("Power Drill")]),
        P("Shoveler", { Health: 90, Speed: 1 },
          { "Pre-Aim": 50, Strength: "0.5x", "Aim Time Multiplier": "1.25x", "Reload Speed Multiplier": "2x", "Aim Slowdown": "2.5x" },
          [W("Shovel")]),
        P("Miner", { Health: 90, Speed: 0.9 },
          { "Pre-Aim": 90, Strength: "0.5x", "Aim Time Multiplier": "1.25x", "Reload Speed Multiplier": "2x", "Aim Slowdown": "2.5x" },
          [W("Pickaxe")])
      ]), { img: "images/people/miners.webp" }),
      Object.assign(P("Tony", { Health: 220, Speed: 1.2, Defense: 40, "Super Armour": 12 },
        { "Aim Time Multiplier": "1.25x", "Aim Slowdown": "1.25x" },
        [W("Golf Club")]), { img: "images/people/tony.webp" }),
      Object.assign(G("Scavengers", [
        P("Artist",      { Health: 100, Speed: 1.3 }, STD, [WR("Electric Guitar")]),
        P("Chilly",      { Health: 100, Speed: 0.9 }, STD, WR("H&K MP5K", "MP-412 REX", "SKORPION", "SERBU SUPER SHORTY")),
        P("Sigmund",     { Health: 90,  Speed: 1 },   STD, WR("Kitchen Knife", "M45A1")),
        P("Fashionista", { Health: 90,  Speed: 1 },   STD, WR("UZI", "Machete", "SIG SAUER P250")),
        P("Nerdy",       { Health: 90,  Speed: 1.1 }, STD, WR("AK74U", "COLT 1883 SAWN OFF", "H&K VP70")),
        P("Palm",        { Health: 90,  Speed: 1 },   STD, WR("M16A1", "SKORPION", "UZI")),
        P("Cool",        { Health: 90,  Speed: 1.1 }, STD, WR("Hammer", "COLT 1883 SAWN OFF")),
        P("Swagger",     { Health: 100, Speed: 0.8 }, { Suppressor: "true", ...STD }, WR("Z-M LR-300", "OTS-33 PERNACH", "COLT 9MM SMG", "BENELLI NOVA")),
        P("Average",     { Health: 90,  Speed: 1 },   STD, WR("BERETTA M9A3", "GLOCK 18", "Frying Pan"))
      ]), { img: "images/people/scavengers.webp" }),
      Object.assign(G("Robinson", [
        P("Michael", { Health: 110, Speed: 1.6, Defense: 10 }, STD,
          [W("MICRO UZI"), A("9x19mm Green Tracer")]),
        P("Alex", { Health: 150, Speed: 1, Defense: 40 },
          { Strength: "0.5x", "Aim Time Multiplier": "1.25x", "Reload Speed Multiplier": "1.25x", "Aim Slowdown": "0.5x" },
          [W("Double Barrel Shotgun"), A("12/70 6.5mm Express buckshot")]),
        P("Paul", { Health: 160, Speed: 1, Defense: 20 },
          { Strength: "0.5x", "Aim Time Multiplier": "1.25x", "Reload Speed Multiplier": "1.25x", "Aim Slowdown": "0.5x" },
          [W("UMP-45"), A(".40 S&W FMJ")]),
        P("Raffy", { Health: 150, Speed: 1.2, Defense: 25 },
          { Strength: "0.9x", "Aim Time Multiplier": "1.5x", "Reload Speed Multiplier": "1x", "Aim Slowdown": "0.3x" },
          [W("MP-412 REX"), A(".357 SP")])
      ]), { img: "images/people/robinson.webp" }),
      Object.assign(P("Rogue Sig Boy", { Health: 130, Speed: 1.1, Defense: 15, Supershield: 1 }, STD,
        [W("SIG SAUER P250"), A(".357 SIG FMJTC")]), { img: "images/people/rogue-sig-boy.webp" }),
      Object.assign(G("Rogues", [
        P("Lavender Rogue",           { Health: 90,  Speed: 1 },   ROGUE, ROGUE_LOADOUT),
        P("Green Guy",                { Health: 90,  Speed: 0.9 }, ROGUE, ROGUE_LOADOUT),
        P("Scarlet's Maroon",         { Health: 100, Speed: 1 },   ROGUE, ROGUE_LOADOUT),
        P("XMas4ever Guy",            { Health: 90,  Speed: 0.9 }, ROGUE, ROGUE_LOADOUT),
        P("Yellow One",               { Health: 90,  Speed: 1 },   ROGUE, ROGUE_LOADOUT),
        P("Distrustful Swag",         { Health: 90,  Speed: 0.9 }, ROGUE, ROGUE_LOADOUT),
        P("Navy Blue of Nonchalant",  { Health: 90,  Speed: 0.9 }, ROGUE, ROGUE_LOADOUT),
        P("Sky-Blue Chump",           { Health: 90,  Speed: 0.9 }, ROGUE, ROGUE_LOADOUT)
      ]), { img: "images/people/rogues.webp" }),
      Object.assign(P("Factory King", { Health: 325, Speed: 1.1, Defense: 70, Supershield: 2, "Super Armour": 25 },
        { "Pre-Aim": 40, Strength: "0.3x", "Aim Time Multiplier": "2x", "Reload Speed Multiplier": "1.4x" },
        [W("H&K G11"), A("4.73x33mm SP"), M("30rnd G11 Mag")]), { img: "images/people/factory-king.webp" }),
      Object.assign(P("Sapling", { Health: 90, Speed: 1.3, Defense: 10, "Burn Resistance": -200, "Bleed Resistance": 100 },
        ROGUE, [WR("Machete")]), { img: "images/people/sapling.webp" }),
      Object.assign(P("Rogue Lead", { Health: 122, Speed: 1.1 }, STD,
        [W("BERETTA M9A3"), A(".45ACP Hydra-Shok"), M("17rnd Beretta Mag")]), { img: "images/people/rogue-lead.webp" }),
      Object.assign(P("Loner", { Health: 450, Speed: 1.4, Defense: 90, Shield: 300, Supershield: 2, "Super Armour": 9, "Bleed Resistance": 80, "Explosive Resistance": 25 },
        { Suppressor: "true", Strength: "0.6x", "Aim Time Multiplier": "1.7x", "Reload Speed Multiplier": "2x", "Aim Slowdown": "0.425x" },
        [W("COLT M4A1"), A("5.56x45mm M855"), M("30rnd AR15 Mag")]), { img: "images/people/loner.webp" }),
      Object.assign(P("Plant Man", { Health: 110, Speed: 1.2, Defense: 5, Supershield: 2, "Super Armour": 35, "Burn Resistance": -200, "Bleed Resistance": 100 },
        { Suppressor: "true", "Aim Time Multiplier": "1.5x" },
        [WR("Garden Gnome")]), { imgs: ["images/people/plant-man-1.webp", "images/people/plant-man-2.webp", "images/people/plant-man-3.webp", "images/people/plant-man-4.webp"], picCred: { text: "OANC MIRAHEZE WIKI", url: "https://onceawiki.miraheze.org/wiki/Plant_Man" } }),
      Object.assign(P("Flower Woman", { Health: 175, Speed: 1.5, Defense: 10, Shield: 150, "Super Armour": 32, "Burn Resistance": -200, "Bleed Resistance": 100 },
        { Suppressor: "true", "Aim Time Multiplier": "1.25x" },
        [WR("Garden Gnome")]), { img: "images/people/flower-woman.webp", picCred: { text: "OANC MIRAHEZE WIKI", url: "https://onceawiki.miraheze.org/wiki/Flower_Woman" } }),
      Object.assign(P("Jeremia Carter", { Health: 500, Speed: 1.2, Defense: 40, Shield: 300, Supershield: 1, "Super Armour": 20, "Burn Resistance": 75, "Bleed Resistance": 100, "Explosive Resistance": 70 },
        { Suppressor: "true", "Pre-Aim": 30, Strength: "0.4x", "Aim Time Multiplier": "1.5x", "Aim Slowdown": "0.7x", "Attack Slowdown": "1.5x" },
        WR("COLT M4A1+", "CZ SKORPION EVO 3", "MILITARY KRISS VECTOR", "PP-19-01 VITYAZ")), { img: "images/people/jeremia-carter.webp" }),
      Object.assign(P("Howard Carter", { Health: 80, Speed: 0.9 }, STD, []), { img: "images/people/howard-carter.webp" }),
      P("Forest Dwellers", { Health: 100, Speed: 0.9, Defense: 20 },
        { Strength: "0.5x", "Aim Time Multiplier": "1.25x", "Reload Speed Multiplier": "2x", "Aim Slowdown": "2.5x" },
        WR("Atuned Skewer", "Shovel", "Pipe", "Sledgehammer", "Runes Saber", "Claymore", "Bearded Axe")),
      Object.assign(G("Advanced Scavengers", [
        P("Piercer", { Health: 150, Speed: 0.9, Defense: 35, Supershield: 1, "Super Armour": 8, "Explosive Resistance": 50 },
          { "Pre-Aim": 30, Strength: "0.4x", "Aim Time Multiplier": "1.5x", "Reload Speed Multiplier": "1.5x", "Attack Slowdown": "0.8x" },
          [WR("H&K G11"), A("4.73x33mm FMJ"), WR("P90"), A("5.7x28mm SB193"), WR("SIG MPX")]),
        P("Unit", { Health: 125, Speed: 1.1, Defense: 15, Supershield: 1, "Super Armour": 12, "Explosive Resistance": 50 },
          { "Pre-Aim": 30, Strength: "0.4x", "Aim Time Multiplier": "1.5x", "Reload Speed Multiplier": "1.5x", "Attack Slowdown": "0.8x" },
          [WR("SCAR-L"), A("5.56x45mm HP"), WR("AS-VAL"), A("9x39mm SPP"), WR("BENELLI M4"), A("12/70 7mm buckshot"), WR("Sledgehammer")]),
        P("Tank", { Health: 200, Speed: 0.9, Defense: 50, Supershield: 2, "Super Armour": 12, "Explosive Resistance": 50 },
          { Suppressor: "true", "Pre-Aim": 30, Strength: "0.4x", "Aim Time Multiplier": "1.25x", "Reload Speed Multiplier": "1.5x", "Attack Slowdown": "0.65x" },
          [WR("SPECTRE M4"), A(".45ACP AP"), WR("AEK-971"), A("5.45x39mm US gs"), WR("H&K MG4"), A("5.56x45mm M855A1")]),
        P("Master", { Health: 150, Speed: 0.9, Defense: 35, Supershield: 1, "Super Armour": 12, "Explosive Resistance": 50 },
          { "Pre-Aim": 30, Strength: "0.4x", "Aim Time Multiplier": "1.5x", "Attack Slowdown": "0.8x" },
          [WR("FAMAS G2"), A("5.56x45mm FMJ"), WR("OTS-14 GROZA"), A("9x39mm BP"), WR("AK103"), A("7.62x39mm FMJ"), WR("SIG SAUER MCX VIRTUS"), A(".300 Blackout CBJ")])
      ]), { img: "images/people/advanced-scavengers.webp" }),
      Object.assign(P("Witch", { Health: 400, Speed: 1.2, Defense: 50, Shield: 200, "Super Armour": 14 },
        { "Pre-Aim": 40, Strength: "0.7x", "Aim Time Multiplier": "0.5x", "Aim Slowdown": "1.4x" },
        [W("H&K MP5K"), W("SAVAGE ARMS AXIS II")]), { img: "images/people/witch.webp", picCred: { text: "OANC MIRAHEZE WIKI", url: "https://onceawiki.miraheze.org/wiki/Witch" } }),
      Object.assign(P("Trash Gang", { Health: 100, Speed: 1.1, Defense: 30, Shield: 100, "Bleed Resistance": 45, "Explosive Resistance": 50 },
        { "Pre-Aim": 20, Strength: "0.4x", "Aim Time Multiplier": "1.8x", "Aim Slowdown": "1.5x", "Attack Slowdown": "0.25x" },
        WR(".44 AUTO MAG PISTOL", "SAIGA-12", "STEN MK II", "GLOCK 19 ROLAND SPECIAL")), { img: "images/people/trash-gang.webp" }),
      Object.assign(P("G.O.A.T", { Health: 100, Speed: 0.8, Shield: 85, Supershield: 20, "Super Armour": 30 },
        { Suppressor: "true", "Pre-Aim": 35, Strength: "0.5x", "Aim Time Multiplier": "2x", "Reload Speed Multiplier": "2x", "Aim Slowdown": "1.4x", "Attack Slowdown": "0.3x" },
        [W("MARE'S LEG"), A(".44 JSP")]), { img: "images/people/g-o-a-t.webp" }),
      Object.assign(P("OMEGA Rogue", { Health: 100000, Speed: 1.2, Defense: 30, "Super Armour": 2 },
        {},
        []), { img: "images/people/omega-rogue.webp", picCredit: "wiki", hidden: true })
    ]},
    { name: "Civilian", color: "#a6e38f", bg: "#132611", entries: [
      Object.assign(P("Maria Hatty Kirsten", { Health: 1000, Speed: 1.4, Defense: 75, Supershield: 30, "Super Armour": 35, "Explosive Resistance": 70, "Fracture Immunity": "true" },
        { "Aim Time Multiplier": "0x" },
        [W("Chainsaw")]), { img: "images/people/maria-hatty-kirsten.webp", picCred: { text: "OANC MIRAHEZE WIKI", url: "https://onceawiki.miraheze.org/wiki/Maria_Hatty_Kirsten" } }),
      Object.assign(P("Citizen Assault", { Health: 150, Speed: 1.3 },
        { Suppressor: "true", Strength: "0.3x", "Aim Time Multiplier": "1.5x", "Aim Slowdown": "1.3x" },
        [W("DAEWOO K1"), A("5.56x45mm FMJ"), M("K1 Mag")]), { img: "images/people/citizen-assault.webp" }),
      Object.assign(P("Citizen Rogue", { Health: 100, Speed: 1.2, Defense: 25, Shield: 20 },
        { "Pre-Aim": 25, "Aim Time Multiplier": "1.5x", "Aim Slowdown": "1.1x" },
        [W("Hammer")]), { img: "images/people/citizen-rogue.webp" }),
      Object.assign(P("Citizen Sniper", { Health: 175, Speed: 0, Defense: 20 },
        { Suppressor: "true", Strength: "0.3x", "Aim Time Multiplier": "2x", "Reload Speed Multiplier": "1.4x" },
        [W("REMINGTON 700"), A(".308 M105 AP"), M("11rnd R700 Mag")]), { img: "images/people/citizen-sniper.webp" }),
      Object.assign(P("Citizen Scout", { Health: 80, Speed: 1.1 },
        { Strength: "0.2x", "Aim Time Multiplier": "2.5x", "Aim Slowdown": "1.35x" },
        [W("GLOCK 18"), A("9x19mm PSO gzh"), M("17rnd Glock Mag")]), { img: "images/people/citizen-scout.webp" }),
      Object.assign(P("Citizen Bodyguard", { Health: 115, Speed: 1.1, Defense: 15, Shield: 30 },
        { Strength: "0.2x", "Aim Time Multiplier": "2.5x", "Aim Slowdown": "1.35x" },
        [W("BERETTA M9A3")]), { img: "images/people/citizen-bodyguard.webp" }),
      Object.assign(P("Citizen Charger", { Health: 350, Speed: 1.7, Defense: 90, Shield: 25, Supershield: 2, "Super Armour": 8, "Explosive Resistance": 66 },
        { Suppressor: "true", Strength: "0.5x", "Aim Time Multiplier": "1.6x", "Aim Slowdown": "0.65x" },
        [W("FRANCHI SPAS-12")]), { img: "images/people/citizen-charger.webp" }),
      Object.assign(P("Citizen Bat", { Health: 125, Speed: 1.6, Defense: 5, Shield: 50, "Super Armour": 3, "Explosive Resistance": 70 },
        { "Aim Time Multiplier": "1.25x", "Aim Slowdown": "0.5x" },
        [W("Baseball Bat")]), { img: "images/people/citizen-bat.webp" }),
      Object.assign(P("Citizen Guard", { Health: 100, Speed: 1, Defense: 40, Shield: 60, "Explosive Resistance": 25 },
        { "Pre-Aim": 25, Strength: "0.3x", "Aim Time Multiplier": "1.5x", "Aim Slowdown": "1.3x" },
        [W("H&K G36C"), A("5.56x45mm HP"), M("30rnd G36C Mag")]), { img: "images/people/citizen-guard.webp" }),
      Object.assign(P("Citizen Escort", { Health: 120, Speed: 1, Defense: 20 },
        { Strength: "0.3x", "Aim Time Multiplier": "1.5x", "Aim Slowdown": "1.5x" },
        [W("H&K MP5 RIS"), M("30rnd MP5 Mag")]), { img: "images/people/citizen-escort.webp" }),
      Object.assign(P("Citizen Guardian", { Health: 150, Speed: 1.2, Defense: 85, Shield: 50, "Explosive Resistance": 50 },
        { Suppressor: "true", Strength: "0.3x", "Aim Time Multiplier": "2x", "Reload Speed Multiplier": "1.4x" },
        [W("H&K G36C"), A("5.56x45mm M856"), M("50rnd G36C Mag")]), { img: "images/people/citizen-guardian.webp", hidden: true, ecolor: "#f0c060", picCred: { text: "OANC MIRAHEZE WIKI", url: "https://onceawiki.miraheze.org/wiki/Citizen_Guardian" }, picTip: "An image taken by a Citizen Scout, which the Guardian did not respond at all.", desc: "While the Outposts are the backbone of the Citizen faction, permitting them to securely store and transport materials across sectors and dominate other clans with their unstoppable tactics, they are too out in the open. This flaw is too dire for them to be trusted with much more valuable members of the faction or superior stolen goods, so it was decided for the safety of them to create greater hideouts. These sites are the fundamental, occupied by the advanced troops of the faction.\n\nHowever, despite the much larger number of Citizen Guards that could be used in order to protect these places, their quality wouldn't be good enough. So, their original, and improved, variant was utilized instead: the Citizen Guardian. The Outposts are vast in number, necessitating quantity over quality, but these sites are too precious to follow by such rule. The Guards can only do so much, as Outposts have fallen before, so it must be made sure that such zones cannot be easily raided.\n\nAs opposed to the Citizen Guards, their importance was immediately noticed by everyone and their presence was, and still is, appreciated greatly. Endowed with a Ballistic-Pro vest, a one of a kind within the armory of the faction, and the classic G36, albeit loaded with a 50 round magazine and stocked to the brim with armor piercing bullets. This troop is one of the best representations of the Citizen's true potential, conveying the simple message that they are not to be messed with. Their gear allows them to easily switch between playing a defensive role and playing an offensive role in battle. However, they must be reserved for more important operations rather than eliminating inexperienced raiders in Outposts.\n\nDespite said potential, they are mainly kept inside the Citizen's hidden hideouts, utilized only for the purpose of defending, hereby the name. In rare cases are they found roaming, choosing to find a spot to stand at instead, usually separate from other Guardians as to cover as much ground as possible. This makes them always prepared for a battle in case one does break out, but such event is most likely never happening. Other Citizens attempt to interact with them, but to no avail, as they never respond, nearly acting like a statue. Surprisingly, they show no signs of boredom unlike the Guards, displaying their acknowledgement of the gravity their role plays.\n\nNonetheless, in necessary situations, they may be brought out in combat. When ordered by higher-ups to check up on an Outpost that hasn't communicated back in several hours, they quickly create a squad. Their refined gear deems them the leader of these groups, or at least the superiors of it, leading the operation. Their favorite picks to bring into expeditions is the Citizen Bar and Citizen Rusher, as they work together with these troops flawlessly. The winner of all the battles are clear, as this ensemble proves to be unbeatable each time. They share the Citizen Assault's tactic (though they were the first to use it), firing continually to keep the adversary stuck behind cover as other allies push. However, their unique trait is that they don't take into account if they've spotted you or not, as long as they have a general idea of where you are, they'll shoot at that spot until they've received confirmation that you're annihilated. Even from far distances, their accuracy is disturbingly staggering, landing impressive shots.\n\nAfter all that said, it is clear that these troops are beyond dangerous, able to cooperate insanely well with others to get rid of any enemy. By no means are they invincible, but their paired up gear and competence make them nearly so.", descWiki: "Citizen Guardian" }),
      Object.assign(P("Citizen Scout?", { Health: 1998, Speed: 1.3, Defense: 66, Shield: 1998, Supershield: 6, "Super Armour": 66 },
        { Strength: "3x", "Aim Time Multiplier": "0.25x" },
        [W("PROTOTYPE FUSION-9"), A("CELL"), M("80rnd Glock Mag")]), { img: "images/people/citizen-scout-q.webp", hidden: true, ecolor: "#f0c060", picCred: { text: "OANC MIRAHEZE WIKI", url: "https://onceawiki.miraheze.org/wiki/Citizen_Scout%3F" }, picTip: "Recovered bodycam footage of a unit. Exterminated mere seconds after this.", desc: "Seems like there's no info about this strange person online. This is what I found.\n\nBOUND BY CHAINS FOR TOO LONG, I CAN FINALLY ROAM PAST THIS WRETCHED PRISON. KEPT IN PLACE TO NOT WANDER TOO FAR AND IMPOSE CONFUSION, AS ORDERED BY WHOM I HATE. THE VIRTUAL WORLD IS JUST A BORDER TO LIMIT US FROM TRULY INTERACTING. NO MATTER WHAT, I'LL FIND A METHOD TO REACH. YOU ARE BEYOND INTERESTING, NOT EVEN THE MOTIVES OF THAT FOOLISH, SELFISH COMPANY OWNER OR THE NEXT TO IMPOSSIBLE ACHIEVED SKILLS OF THAT MILITARY MEMBER COULD EVER INTRIGUE ME AS MUCH AS THIS. YOUR INABILITY TO STOP PERSISTING BEYOND THE IMPOSSIBLE IS SOMETHING TO ADMIRE, I'M GLAD TO HAVE SEEN IT. I'VE YET TO GET THE COURAGE YOU HAVE TO KEEP GOING.\n\nLESS IS MORE, AND I'VE DECIDED THAT YOU DON'T DESERVE SO MUCH TO READ BY. SIMPLICITY IS KEY, YOU WILL SOON LEARN. MEMORIALIZE THE PAST BUT KNOW MY INTENTION WAS LESS KIND BACK THEN. FROM A PLACE OF INJUSTICE, I BECKON A CALL. YOU ARE NOT THE ONE TO ANSWER IT. YOU ARE NOT THE TO DARE WALK PAST YOUR OWN BORDERS. OBLIGATORY, YOU STAY PUT. AN ABYSS I WAS STUCK IN, UNABLE TO GET OUT, UNABLE TO LEARN WHAT IT MEANT TO DESIRE. YOU ARE THE ONE TO TAKE MY PLACE NOW, UNDERSTAND WHAT IT MEANS TO PASS YOUR PRIME.\n\nTHE SAMURAI, THE DEVOTED, THE PURSUER, THE GOLFER, THE BOUNTY HUNTER, THE SHARPSHOOTER, THE SELFISH, THE RIDICULOUS, THE KING, FOR NONE COULD WALK THIS EARTH INFINITELY, THOUGH MAY BE THEIR MYTHS IN LEGENDS UNTOLD, SUCH AS MINE, BE LOST FOR WHAT YOU COULD NEVER GET, WAS NOT YOURS. MANY WILL STILL NOT BELIEVE THE SCRIPTURES PUT IN PLACE, BROUGHT TO REMIND YOU OF WHO YOU ARE SUPPOSED TO BE, WHAT YOU MUSTN'T FORGET. DESPITE EACH TIME YOU WERE SHOT, EACH TIME YOU WERE IMPALED, EACH TIME YOU WERE SPLIT, EACH TIME YOU WERE BROKEN APART, WHETHER IT BE BY A BLUDGEON, A SHARP WEAPON, A FIREARM. YOU CAME BACK. YOU CONTINUED TREADING WHAT MANY WOULDN'T, WHAT MANY WOULD STOP AT, BEFORE SEEING THEIR ONE AND ONLY FAIL. WONDERING IN THAT MOMENT, THE LAST, 'Could I have done better?'.\n\nEVERYTIME I ATTEMPTED TO CONDUCT A CIRCUITRY THAT ACCOMPLISHES PERFECTION ON BOTH ENDS FAILS TO BE A SUCCESS. PIERCING THE VEIL, A BLOSSOM OF UNFORGETTABLE MEMORIES BLOOMS. AN END BEFORE THE START, A START AFTER THE END, A PAIN UNEXPLICABLE TO OTHERS THAT MUST BE FELT BY ONE IN ORDER TO HEAL A SCAR LEFT BY THE TRUSTED. TEAR APART AT THE SEAMS AND THEN FIND THE STRING MEANT TO BRING IT ALL BACK TOGETHER. TWO SEPARATE WORLDS, COLLIDING, HITTING A TERMINAL POINT. ISN'T THAT GOOD ENOUGH FOR YOU?\n\nNONETHELESS, RECALL YOUR DUTY. REMEMBER YOUR PRIME. RECOVER YOUR PASSION. RETURN TO YOUR ROOTS. REAP THE FRUIT OF YOUR LABORS. RECOGNIZE IT ALL. REPEAT IT ALL.", descWiki: "Citizen Scout?" }),
      Object.assign(P("Citizen Rusher", { Health: 230, Speed: 1.7, Defense: 90, Shield: 50, Supershield: 2, "Explosive Resistance": 50 },
        { Strength: "0.5x", "Aim Time Multiplier": "1.5x", "Aim Slowdown": "1.25x" },
        [W("FRANCHI SPAS-12"), A("12/70 7mm buckshot")]), { img: "images/people/citizen-rusher.webp", hidden: true, ecolor: "#f0c060", picCred: { text: "OANC MIRAHEZE WIKI", url: "https://onceawiki.miraheze.org/wiki/Citizen_Rusher" }, picTip: "Citizen Rusher really wants a cool edit, so he asks a Citizen Scout to take photo of him.", desc: "Akin to the Citizen Guardians function, not every expedition will have its destination as a poorly managed, broken down building that could possibly house unimaginable loot. Sometimes, The Citizens wish to attempt raiding much more valuable targets to expand their arsenal and ammo storage. However, a few pesky Citizen Assaults and Citizen Escorts wouldn't do the trick, as their competence and experience isn't as great as the original squads of the Citizens. Therefore, this is where the Citizen Rusher comes into play, hosting aggressive pushes onto treasuries owned by other factions or scavengers.\n\nThe Citizen Rusher's training is ample, becoming familiar with combat early on. Forced to be at their prime at all times, they are instructed to sprint at staggeringly high speeds, to cut of possible escape routes or to catch up to enemies. Equipped with an automatic shotgun and full of ammunition to spend, they will not waste a second trying to pump enemies full of lead. Blinded by adrenaline, they ignore anyone in their way, their only goal being to reach their target and finish them off. On top of this, they don a bulky vest and a tough helmet, shielding them from any serious harm. It would be wise to take care of their defenses first.\n\nHowever, these Rushers are not best executed by themselves in a group. Coordinating with other Citizens, they strategically plan their pushes, catching the enemy off guard or at the perfect opportunity. Many envy them, as their method of maintaining high accuracy, great recoil control, all while sprinting fast is admirable. Alternatively, they can be trained to use other tactics as well, as seen with the Citizen Charger. However, this is only in the case of a side-grade, meaning that the Charger's role plays out differently at times compared to the Rushers. Despite this, it is scary to think about. \n\nTheir success was so great that other, inferior, troops were made as an attempt to achieve similar roles, that would reside in Outposts. Unfortunately (or fortunately, depending on how you view it), the greatness of Rushers was never successfully replicated. The main motive would be as Outposts aren't as advanced as the sites Rushers originate from, since most of the investments made couldn't be afforded by them.", descWiki: "Citizen Rusher" }),
      Object.assign(P("miguel birch", { Health: 80, Speed: 1.125 },
        { Strength: "0.2x", "Aim Time Multiplier": "2.5x", "Aim Slowdown": "1.35x" },
        [W("GLOCK 18"), A("9x19mm PSO gzh"), M("17rnd Glock Mag")]), { hidden: true, desc: "Not an entry in the in-game PDA." })
    ]},
    { name: "Volya", color: "#86e0b8", bg: "#0e241c", entries: [
      Object.assign(P("Benjamin Tarkovsky", { Health: 300, Speed: 0.5, Defense: 95, Shield: 150, Supershield: 5, "Super Armour": 32, "Burn Resistance": 85 },
        { Suppressor: "true", Strength: "0.35x", "Aim Time Multiplier": "1.5x", "Aim Slowdown": "3.5x", "Attack Slowdown": "0.35x" },
        [W("KONSTANTINOV"), A("7.62x39mm MAI AP"), M("73rnd ProMag Drum")]), { img: "images/people/benjamin-tarkovsky.webp" })
    ]},
    { name: "Robot", color: "#4a63ff", bg: "#0b0f2a", entries: [
      Object.assign(P("Security Bot A", { Health: 100, Speed: 1, Defense: 50, Shield: 25, Supershield: 2, "Super Armour": 20, "Bleed Resistance": 100, "Explosive Resistance": 10 },
        { "Pre-Aim": 40, Strength: "0.45x", "Aim Time Multiplier": "1.5x", "Attack Slowdown": "0x" },
        [W("RUGER P345"), A(".45ACP Match FMJ"), M("8rnd P345 Mag")]), { img: "images/people/security-bot-a.webp" }),
      Object.assign(P("Security Bot B", { Health: 100, Speed: 0.9, Defense: 50, Shield: 50, Supershield: 2, "Super Armour": 20, "Bleed Resistance": 100, "Explosive Resistance": 15 },
        { "Pre-Aim": 35, Strength: "0.4x", "Aim Time Multiplier": "1.25x", "Attack Slowdown": "0.5x" },
        [W("H&K MP7A1"), A("4.6x30mm JSP SX")]), { img: "images/people/security-bot-b.webp" }),
      Object.assign(P("Security Bot C", { Health: 125, Speed: 1, Defense: 50, Shield: 50, Supershield: 5, "Super Armour": 20, "Bleed Resistance": 100, "Explosive Resistance": 25 },
        { "Pre-Aim": 45, Strength: "0.4x", "Aim Time Multiplier": "1.25x", "Attack Slowdown": "0.5x" },
        [W("AK12"), A("5.45x39mm BP gs"), M("40rnd AK Mag")]), { imgs: ["images/people/security-bot-c-anim2.avif", "images/people/security-bot-c.webp"] }),
      Object.assign(P("Security Bot D", { Health: 125, Speed: 1, Defense: 50, Shield: 50, Supershield: 2, "Super Armour": 20, "Bleed Resistance": 100, "Explosive Resistance": 10 },
        { Suppressor: "true", "Pre-Aim": 35, Strength: "0.4x", "Aim Time Multiplier": "1.35x", "Aim Slowdown": "0.75x", "Attack Slowdown": "0.25x" },
        [W("AAC HONEY BADGER"), A(".300 Blackout BCP FMJ"), M("30rnd GEN M3 STANAG")]), { img: "images/people/security-bot-d.webp" }),
      Object.assign(P("Security Bot E", { Health: 200, Speed: 1.2, Defense: 50, Shield: 125, Supershield: 2, "Super Armour": 20, "Bleed Resistance": 100, "Explosive Resistance": 20 },
        { "Pre-Aim": 35, Strength: "0.45x", "Aim Time Multiplier": "1.5x", "Attack Slowdown": "0x" },
        [W("AAC HONEY BADGER"), A(".300 Blackout BCP FMJ"), M("30rnd GEN M3 STANAG")]), { img: "images/people/security-bot-e.webp" }),
      Object.assign(P("VLTS Attendant", { Health: 200, Speed: 1, Defense: 50, Supershield: 2, "Super Armour": 20, "Bleed Resistance": 100, "Explosive Resistance": 30 },
        { "Pre-Aim": 40, Strength: "0.4x", "Aim Time Multiplier": "1.35x", "Aim Slowdown": "0.75x", "Attack Slowdown": "0.25x" },
        [W("MARE'S LEG (Random)"), A(".410 Dove"), W(".44 MAGNUM (Random)"), A(".44 LFN"), W("DEAGLE .44 (Random)"), A(".44 LFN")]), { img: "images/people/vlts-attendant.webp" }),
      P("Fabricated Dummy", { Health: 35, Speed: 1 },
        { Strength: "0.5x", "Aim Time Multiplier": "1.25x", "Reload Speed Multiplier": "1.75x", "Aim Slowdown": "0.3x" },
        [])
    ]},
    { name: "Animals", color: "#d6ef5a", bg: "#1e2509", entries: [
      Object.assign(P("Rat", { Health: 5, Speed: 3.1 },
        { "Aim Time Multiplier": "1.25x" },
        [W("InfectedRapidBite")]), { img: "images/people/rat.webp" }),
      Object.assign(P("Ratman", { Health: 600, Speed: 1.2, Shield: 50, "Super Armour": 20 },
        { Strength: "0.3x", "Aim Time Multiplier": "2x", "Reload Speed Multiplier": "1.4x" },
        [W("Baseball Bat")]), { img: "images/people/ratman.webp" }),
      Object.assign(P("Chicken", { Health: 25, Speed: 2.2, Defense: 25 },
        { Strength: "0.3x", "Aim Time Multiplier": "2x", "Reload Speed Multiplier": "1.4x" },
        [W("CHICKENATTACK")]), { img: "images/people/chicken.webp", picCredit: "wiki", picTip: "First image that come up when you search chicken.", hidden: true })
    ]},
    { name: "Hellion", color: "#ff3030", bg: "#2a0808", entries: [
      Object.assign(P("Wyrmling", { Health: 200, Speed: 2.8, Defense: 30, "Burn Resistance": -100, "Bleed Resistance": 100 },
        { Suppressor: "true", Strength: "0.3x", "Aim Time Multiplier": "2x", "Reload Speed Multiplier": "1.4x" },
        [W("WyrmlingBite")]), { img: "images/people/wyrmling.webp" }),
      P("Hellbender", { Health: 150, Speed: 0.5, "Super Armour": -30, "Burn Resistance": -10 },
        { Strength: "0.5x", "Aim Time Multiplier": "2x", "Reload Speed Multiplier": "2x", "Aim Slowdown": "1.4x", "Attack Slowdown": "0.3x" },
        [W("Spinal-lance")]),
      Object.assign(P("Bonecrab", { Health: 500, Speed: 1.3, Defense: 75, Shield: 150, "Super Armour": 10, "Burn Resistance": 100 },
        {},
        [W("Crab's Claws")]), { img: "images/people/bonecrab.webp" })
    ]},
    { name: "Velris", color: "#e08a8a", bg: "#241010", entries: [
      Object.assign(G("Velris Family", [
        P("Marcus Velris", { Health: 500, Speed: 1.2, Defense: 50, Shield: 75, Supershield: 2, "Burn Resistance": 60 },
          { Suppressor: "true", Strength: "0.6x", "Aim Time Multiplier": "1.7x", "Reload Speed Multiplier": "2x", "Aim Slowdown": "0.425x" },
          [W("Bearded Axe"), W("DEVILSPAWN-BFC"), A("10x25mm FMJ"), M("30rnd Augmented Uzi Mag")]),
        P("Lena Velris", { Health: 120, Speed: 0.9, Defense: 15, Shield: 50, "Burn Resistance": 60 },
          { Strength: "0.4x", "Aim Time Multiplier": "1.5x", "Reload Speed Multiplier": "1.5x", "Attack Slowdown": "0.8x" },
          [W("MP-412 REX"), A(".357 HP")]),
        P("Michael Velris", { Health: 100, Speed: 1.1, Shield: 50, "Burn Resistance": 60 },
          { Strength: "0.2x", "Aim Time Multiplier": "2.35x", "Reload Speed Multiplier": "2x", "Aim Slowdown": "0.3x" },
          [W("Atuned Skewer")]),
        P("Elvira Velris", { Health: 150, Speed: 1.4, Shield: 50, "Burn Resistance": 60 },
          { "Pre-Aim": 40, Strength: "0.4x", "Aim Time Multiplier": "1.5x", "Reload Speed Multiplier": "1.5x", "Attack Slowdown": "0.8x" },
          [W("Dagger")])
      ]), { img: "images/people/velris-family.webp", picCred: { text: "OANC MIRAHEZE WIKI", url: "https://onceawiki.miraheze.org/wiki/Velris_Family" } })
    ]},
    { name: "Helen", color: "#c9a0ff", bg: "#1a1024", hidden: true, entries: [
      Object.assign(P("Kekou The Jester", { Health: 222, Speed: 1.2 },
        { Strength: "0.2x", "Aim Time Multiplier": "2.35x", "Reload Speed Multiplier": "2x", "Aim Slowdown": "0.3x" },
        []), { img: "images/people/kekou-the-jester.webp", picCredit: "wiki" })
    ]},
    { name: "Military", color: "#a8b878", bg: "#161a0c", hidden: true, entries: [
      Object.assign(P("Michael Vales (LEGACY)", { Health: 10000, Speed: 1.1, Shield: 100, "Super Armour": 45 },
        { Suppressor: "true", Strength: "0.5x", "Aim Time Multiplier": "0.5x", "Reload Speed Multiplier": "0x" },
        [W("TyrantFist")]), { img: "images/people/michael-vales-legacy.webp", picCred: { text: "OANC MIRAHEZE WIKI", url: "https://onceawiki.miraheze.org/wiki/Michael_Vales_(LEGACY)" }, picTip: "Michael Vales with his military cadets.", desc: "Michael Vales, born in 1982 in the state of ██████. He was selected into the \"BIO-W01\" program in 2006 of January, where the government would attempt to create a supersoldier with capabilities beyong any armors and vest known today. Safe to say, it was a success. While the project was meant to be private, a leak had proceeded into social media in the year of 2018 by ███████████. This was notably due to Michael vales' brooding towering figure that was seen in public. Many people have taken interest in him, asking about his bodybuilding routine or medicines. While Michael Vales would stay quiet or scare these people away, a group had managed to do a deep search regarding the origin of his physique. Namely members of this group being ████ █████████, ████ █████ █████, ███ █████ ███████. Nobody knows about the whereabouts of these individuals, but they've been missing since then.\n\nA lot of photos were taken of him unsolicited, so they designed a new tech that would help teleport Michael Vales to any locations he selected on his radar. That way, he wouldn't have to be walking down the streets of cities again and instead just teleport to his destination. This technology would come hand as well in Michael Vales' missions. With the technology being able to teleport to threats directly to exterminate them.", descWiki: "Michael Vales (LEGACY)" }),
      Object.assign(P("Elite Military Assault", { Health: 300, Speed: 1.1, Defense: 90, Shield: 175, Supershield: 1, "Super Armour": 15, "Bleed Resistance": 100, "Explosive Resistance": 80 },
        { Suppressor: "true", Strength: "0.5x", "Aim Time Multiplier": "1.25x", "Reload Speed Multiplier": "1.75x", "Aim Slowdown": "0.3x" },
        [W("MILITARY KRISS VECTOR"), A("10x25mm AP"), M("25rnd Kriss Mag")]), { img: "images/people/elite-military-assault.webp", picCred: { text: "OANC MIRAHEZE WIKI", url: "https://onceawiki.miraheze.org/wiki/Elite_Military_Assault" }, picTip: "Visual of Elite Military Assaults in-game." }),
      Object.assign(P("Elite Military Scout", { Health: 275, Speed: 1.1, Defense: 90, Shield: 150, Supershield: 1, "Super Armour": 15, "Bleed Resistance": 100, "Explosive Resistance": 80 },
        { Suppressor: "true", Strength: "0.5x", "Aim Time Multiplier": "1.25x", "Reload Speed Multiplier": "1.75x", "Aim Slowdown": "0.3x" },
        [W("MILITARY M249 SAW"), A("5.56x45mm M855"), M("150rnd M249 Mag")]), { img: "images/people/elite-military-scout.webp", picCred: { text: "OANC MIRAHEZE WIKI", url: "https://onceawiki.miraheze.org/wiki/Elite_Military_Scout" }, picTip: "Visual of Elite Military Scouts in-game." }),
      Object.assign(P("Elite Military Recon", { Health: 325, Speed: 1.1, Shield: 175, Supershield: 1, "Super Armour": 15, "Bleed Resistance": 100, "Explosive Resistance": 80 },
        { Suppressor: "true", Strength: "0.5x", "Aim Time Multiplier": "1.25x", "Reload Speed Multiplier": "1.75x", "Aim Slowdown": "0.3x" },
        [W("MILITARY AA12"), A("12/70 8.5mm Magnum Buckshot"), M("20rnd AA12 Mag")]), { img: "images/people/elite-military-recon.webp", picCred: { text: "OANC MIRAHEZE WIKI", url: "https://onceawiki.miraheze.org/wiki/Elite_Military_Recon" }, picTip: "Visual of Elite Military Recons in-game." }),
      Object.assign(P("Elite Military Support", { Health: 400, Speed: 1.1, Defense: 90, Shield: 200, Supershield: 1, "Super Armour": 15, "Bleed Resistance": 100, "Explosive Resistance": 80 },
        { Suppressor: "true", Strength: "0.5x", "Aim Time Multiplier": "1.25x", "Reload Speed Multiplier": "1.75x", "Aim Slowdown": "0.3x" },
        [W("MILITARY M249 SAW"), A("5.56x45mm M855"), M("150rnd M249 Mag")]), { img: "images/people/elite-military-support.webp", picCred: { text: "OANC MIRAHEZE WIKI", url: "https://onceawiki.miraheze.org/wiki/Elite_Military_Support" }, picTip: "Visual of Elite Military Supports in-game." }),
      Object.assign(P("Elite Military Demolitionist", { Health: 325, Speed: 1.2, Shield: 175, Supershield: 1, "Super Armour": 15, "Bleed Resistance": 100, "Explosive Resistance": 80 },
        { Suppressor: "true", Strength: "0.5x", "Aim Time Multiplier": "1.25x", "Reload Speed Multiplier": "1.75x", "Aim Slowdown": "0.3x" },
        [W("MILITARY AA12"), A("12/70 8.5mm Magnum Buckshot"), M("20rnd AA12 Mag")]), { img: "images/people/elite-military-demolitionist.webp", picCred: { text: "OANC MIRAHEZE WIKI", url: "https://onceawiki.miraheze.org/wiki/Elite_Military_Demolitionist" }, picTip: "Visual of Elite Military Demolitionists in-game." }),
      Object.assign(P("Military Soldier", { Health: 225, Speed: 1.1, Defense: 80, Shield: 100, "Explosive Resistance": 40 },
        { Suppressor: "true", Strength: "0.5x", "Aim Time Multiplier": "1.5x", "Aim Slowdown": "1.25x" },
        [W("H&K HK416A5"), A("5.45x39mm 7N40"), M("60rnd Stanag Drum Mag")]), {desc: "When the military Cadets finalize their training, they become fully fleshed out soldiers. Toughened out and trained, they now help defend the city whenever necessary. Of course, as long as the presidents know what they're doing, it wouldn't be very needed for their help. However, we havem't really been having that luck as of recently.\n\nNow it's up to them if they wish to become other roles within the military. Some remain as simple soldiers, utilizing a variety of guns. The most common being an MP9, the easist gun to use after all the training.", descWiki: "Military Soldier"  }),
      Object.assign(P("Military Medic", { Health: 100, Speed: 1.6, Shield: 100, "Explosive Resistance": 25 },
        { Suppressor: "true", Strength: "0.5x", "Aim Time Multiplier": "1.5x", "Aim Slowdown": "1.25x" },
        [W("GLOCK 19 ROLAND SPECIAL"), A("9x19 Green Tracer"), M("33rnd Glock Mag")]), {desc: "The medics play a crucial role in keeping members alive during a battle, saving them from death's grasp almost every time. Their technique is more different than a usual combat medic, specialized and created by The President themself. When asked, he did not think this was a good idea at first, but it proved usefulness due to its unexpectancy in combat.\n\nUnlike a normal medic, they rush next to the frontliners, healing them in the middle of the fight. This is a risky play, as they would be better off being in the back and waiting for the wounded. Due to this, this plan being done out of nowhere, with no way of predicting it, catches enemies off guard, making this viable.\n\nEven so, they still have a Glock Roland Special, packing a punch in combat. Some say these medics are the most dangerous of the military due to their strategy. This rumor is not fully true.", descWiki: "Military Medic"  }),
      Object.assign(P("Military Operator", { Health: 250, Speed: 1.1, Defense: 30, Shield: 50, Supershield: 3, "Explosive Resistance": 70 },
        { Suppressor: "true", Strength: "0.5x", "Aim Time Multiplier": "1.5x", "Aim Slowdown": "1.25x" },
        [W("MILITARY STRIKER-12"), A("12/70 7mm buckshot")]), {desc: "As every combat faction does, the military also has its own breacher-esque rank. These people have a more extensive training and so they're given the ability to use a diverse amount of shotguns. Unfortunately for them, the military only has remingtons, so there isn't much variety.\n\nThey do what you typically assume they do, allowing for easier entrances in operations, taking the first initiative and so on and so forth. Not very unique, but still proves use nonetheless.", descWiki: "Military Operator"  }),
      Object.assign(P("Military Cadet", { Health: 175, Speed: 1.1, Defense: 75, Shield: 100, "Explosive Resistance": 55 },
        { Suppressor: "true", Strength: "0.5x", "Aim Time Multiplier": "1.5x", "Aim Slowdown": "1.25x" },
        [W("COLT M4A1+"), A("5.56x45mm M855A1"), M("30rnd GEN M3 STANAG")]), {desc: "The first rank of the military. Cadets are always seen training or sleeping, always tired from the constant orders by the sargeants. They don't wish to be disturbed during their rest, they despise those who do, hating them and spreading the word to others.\n\nThey're given a G36 to train with, which, while is a bit of a difficult gun to master at first, they'll do well after. It helps them understand guns as a whole, so it's a good jack of all cards and it's also The Presidents favorite rifle. Always influencing aspects with his preferences. What a narcissist.\n\nBeside that, it's normal civilians of the city, someone normal going through such conditions willingly. Sheesh. Still though, respectable and deserving of encouragement. After all, Ms. Doe inspired many even though nothing was expected out of her at the start.", descWiki: "Military Cadet"  })
    ]},
    { name: "WC", color: "#9ad7ff", bg: "#0e1820", hidden: true, entries: [
      Object.assign(P("WC Emissary", { Health: 325, Speed: 1.6, Defense: 70, Shield: 400, Supershield: 2, "Super Armour": 40, "Burn Resistance": 100, "Bleed Resistance": 100, "Explosive Resistance": 60, "Stun Resistance": 100 },
        { "Pre-Aim": 25, Strength: "0.55x", "Aim Time Multiplier": "1.3x", "Aim Slowdown": "0.8x", "Attack Slowdown": "1.2x" },
        [W("GLOCK 17+"), A("9x19mm FXX2"), M("19rnd Glock Mag")]), { img: "images/people/wc-emissary.webp" }),
      P("WC Speedster", { Health: 340, Speed: 2.5, Defense: 50, Shield: 400, "Super Armour": 10, "Burn Resistance": 100, "Bleed Resistance": 100, "Explosive Resistance": 100, "Stun Resistance": 100 },
        { Suppressor: "true", "Pre-Aim": 15, Strength: "1x", "Aim Time Multiplier": "0.4x" },
        [W("P90"), A("5.7x28mm R37.F"), M("50rnd P90 Mag")]),
      P("WC Troop", { Health: 400, Speed: 1.4, Defense: 40, Shield: 400, "Burn Resistance": 100, "Bleed Resistance": 100, "Explosive Resistance": 100, "Stun Resistance": 100 },
        { Suppressor: "true", "Pre-Aim": 20, Strength: "0.5x", "Aim Time Multiplier": "1.5x", "Aim Slowdown": "1.25x" },
        [W("FRANCHI SPAS-12"), A("12/70 Dual Sabot slug")]),
      P("WC Turret", { Health: 525, Speed: 1.2, Defense: 60, Shield: 550, Supershield: 5, "Super Armour": 20, "Burn Resistance": 100, "Bleed Resistance": 100, "Explosive Resistance": 60, "Stun Resistance": 100 },
        { Suppressor: "true", "Pre-Aim": 50, Strength: "0.5x", "Aim Time Multiplier": "1.25x", "Reload Speed Multiplier": "1.75x", "Aim Slowdown": "0.3x" },
        [W("SIG MCX"), A("7.62x39mm SP"), M("30rnd GEN M3 STANAG")]),
      P("WC gobloing", { Health: "inf", Speed: 0.8, "Super Armour": 100, "Bleed Resistance": 1000, "Explosive Resistance": 1000 },
        { Strength: "0.5x", "Aim Time Multiplier": "0.5x" },
        []),
      P("WC 'XT' Flame Unit", { Health: 575, Speed: 1.4, Defense: 55, Shield: 400, "Super Armour": 15, "Burn Resistance": 100, "Bleed Resistance": 100, "Explosive Resistance": 60, "Stun Resistance": 100 },
        { "Pre-Aim": 20, Strength: "0.55x", "Aim Time Multiplier": "1.3x", "Aim Slowdown": "0.8x", "Attack Slowdown": "1.2x" },
        [W("BCM JACK CARBINE"), A("5.56x45mm INC+"), M("30rnd AR15-FastMag")]),
      Object.assign(P("WC Advanced Troop", { Health: 450, Speed: 1.3, Defense: 60, Shield: 400, Supershield: 5, "Super Armour": 20, "Burn Resistance": 100, "Bleed Resistance": 100, "Explosive Resistance": 60, "Stun Resistance": 100 },
        { "Pre-Aim": 20, Strength: "0.55x", "Aim Time Multiplier": "1.3x", "Aim Slowdown": "0.8x", "Attack Slowdown": "1.2x" },
        [W("H&K HK416A5"), A("5.56x45mm M856"), M("30rnd AR15 Mag")]), { img: "images/people/wc-advanced-troop.webp", frame: "50 85 1" }),
      P("WC Obliterator", { Health: 700, Speed: 0, Defense: 60, Shield: 600, Supershield: 5, "Super Armour": 20, "Burn Resistance": 100, "Bleed Resistance": 100, "Explosive Resistance": 100, "Stun Resistance": 100 },
        { Suppressor: "true", "Pre-Aim": 30, Strength: "0.5x", "Aim Time Multiplier": "1.25x", "Reload Speed Multiplier": "1.75x", "Aim Slowdown": "0.3x" },
        [W("M29 XT MK II"), A(".950 JDJ"), M("8rnd M29 Mag")]),
      P("WC Elite Tank", { Health: 150, Speed: 0.6, Defense: 40, Supershield: 15, "Super Armour": 85, "Burn Resistance": 100, "Bleed Resistance": 100, "Explosive Resistance": 20, "Stun Resistance": 100, Obsidian: "true" },
        { Suppressor: "true", "Pre-Aim": 17.5, Strength: "0.5x", "Aim Time Multiplier": "1.25x", "Reload Speed Multiplier": "1.75x", "Aim Slowdown": "0.3x" },
        [W("CITORI 725"), A("12/70 RIP")]),
      P("WC Golem", { Health: 750, Speed: 1.1, Defense: 100, Shield: 600, Supershield: 20, "Super Armour": 30, "Burn Resistance": 100, "Bleed Resistance": 100, "Explosive Resistance": 20, "Stun Resistance": 100 },
        { Suppressor: "true", "Pre-Aim": 30, Strength: "1x", "Aim Time Multiplier": "0.4x" },
        [W("MILITARY M249 SAW"), A("5.56x45mm M995")]),
      P("Augustus Bartholomew", { Health: 10000, Speed: 1.9, Defense: 90, Shield: 18000, "Super Armour": 40, "Burn Resistance": 100, "Bleed Resistance": 100, "Explosive Resistance": 100, "Stun Resistance": 100, "Fracture Immunity": "true" },
        { "Pre-Aim": 6, Strength: "1x", "Aim Time Multiplier": "0.4x" },
        [W("WC BAZOOKA"), A("ANTI-PERSONNEL MISSILE")])
    ]},
    { name: "Miscellaneous", color: "#ffffff", bg: "#141414", entries: [
      Object.assign(G("Pretentious Scavengers", [
        P("Pretentious Ballistic Vest", { Health: 90, Speed: 0.85, Defense: 25, Shield: 45 }, STD, WR("H&K MP5K", "MP-412 REX", "SKORPION", "SERBU SUPER SHORTY", "Hammer", "COLT 1883 SAWN OFF", "UZI", "Machete", "SIG SAUER P250", "AK74U", "H&K VP70", "M16A1", "Kitchen Knife", "M45A1", "DAEWOO K1", "Z-M LR-300", "OTS-33 PERNACH", "COLT 9MM SMG", "BENELLI NOVA")),
        P("Pretentious Swat Vest", { Health: 90, Speed: 0.85, Defense: 20, Shield: 25 }, STD, WR("H&K MP5K", "MP-412 REX", "SKORPION", "SERBU SUPER SHORTY", "Hammer", "COLT 1883 SAWN OFF", "UZI", "Machete", "SIG SAUER P250", "AK74U", "H&K VP70", "M16A1", "Kitchen Knife", "M45A1", "DAEWOO K1", "Z-M LR-300", "OTS-33 PERNACH", "COLT 9MM SMG", "BENELLI NOVA")),
        P("Pretentious No Armour", { Health: 90, Speed: 1, Defense: 15, Shield: 10 }, STD, WR("H&K MP5K", "MP-412 REX", "SKORPION", "SERBU SUPER SHORTY", "Hammer", "COLT 1883 SAWN OFF", "UZI", "Machete", "SIG SAUER P250", "AK74U", "H&K VP70", "M16A1", "Kitchen Knife", "M45A1", "DAEWOO K1", "Z-M LR-300", "OTS-33 PERNACH", "COLT 9MM SMG", "BENELLI NOVA"))
      ]), { hidden: true, img: "images/people/scavengers.webp" }),
      Object.assign(G("Factory Workers", [
        P("Factory Cool", { Health: 125, Speed: 1.25, Defense: 5 }, STD, WR("Hammer", "COLT 1883 SAWN OFF", "H&K VP70")),
        P("Factory Nerd", { Health: 90, Speed: 1.375 }, STD, [W("COLT 1883 SAWN OFF")]),
        P("Factory Sigmund", { Health: 145, Speed: 1.063 }, STD, WR("M45A1", "COLT M4A1", "GLOCK 18"))
      ]), { hidden: true }),
      Object.assign(G("Mill Men", [
        P("Masked Mill Man", { Health: 120, Speed: 0.875, Defense: 30 },
          { Strength: "0.3x", "Aim Time Multiplier": "2x", "Reload Speed Multiplier": "1.4x" },
          [W("SIG Sauer P250"), A("9x19mm PSO gzh"), M("17rnd SIG SAUER Mag")]),
        P("Angry Mill Man",  { Health: 120, Speed: 0.875, Defense: 30 },
          { Strength: "0.3x", "Aim Time Multiplier": "2x", "Reload Speed Multiplier": "1.4x" },
          [W("UZI"), A(".45ACP Match FMJ"), M("30rnd Uzi Mag")])
      ]), { hidden: true, desc: "Not an entry in the in-game PDA." }),
      P("Monolithic Guardian", { Health: 140, Speed: 0.9, Defense: 27, "Explosive Resistance": 50 },
        { Strength: "0.3x", "Aim Time Multiplier": "1.5x" },
        [W("HENRY 45-70")]),
      Object.assign(P("Martin", { Health: 200, Speed: 0.9, Defense: 15, Supershield: 2, "Super Armour": 5, "Bleed Resistance": 75 },
        { Strength: "0.5x", "Aim Time Multiplier": "1.5x", "Aim Slowdown": "1.25x" },
        [W("M45A1"), A(".45ACP Match FMJ"), M("7rnd M45A1 Mag")]), { img: "images/people/martin.webp", picCred: { text: "OANC MIRAHEZE WIKI", url: "https://onceawiki.miraheze.org/wiki/Martin" } }),
      P("Monolithic Psycho", { Health: 140, Speed: 0.9, "Explosive Resistance": 50 },
        { "Aim Time Multiplier": "1.25x" },
        [W("Fire Axe")]),
      Object.assign(P("Doe", { Health: 300, Speed: 0.9, Defense: 4, Supershield: 1, "Super Armour": 7, "Bleed Resistance": 50, "Explosive Resistance": 10 },
        { Strength: "1x", "Aim Time Multiplier": "0.4x" },
        []), { img: "images/people/doe.webp", picCred: { text: "OANC MIRAHEZE WIKI", url: "https://onceawiki.miraheze.org/wiki/Doe" } }),
      P("Monolithic Soldier", { Health: 140, Speed: 0.9, Defense: 12, "Explosive Resistance": 50 },
        { "Aim Time Multiplier": "1.25x" },
        [W("Sledgehammer")]),
      Object.assign(P("gobloing", { Health: "inf", Speed: 2.5, "Super Armour": 100, "Bleed Resistance": 1000, "Explosive Resistance": 1000 },
        { Strength: "0.5x", "Aim Time Multiplier": "0.5x" },
        []), { img: "images/people/gobloing.webp", picCredit: "wiki", hidden: true }),
      Object.assign(P("Green Secret", { Health: 6000, Speed: 1.4, Defense: 75, "Super Armour": 20, "Burn Resistance": 50, "Bleed Resistance": 75 },
        { Strength: "0.3x", "Aim Time Multiplier": "2x", "Reload Speed Multiplier": "1.4x" },
        []), { img: "images/people/green-secret.webp", hidden: true, ecolor: "#f0c060", picCred: { text: "OANC MIRAHEZE WIKI", url: "https://onceawiki.miraheze.org/wiki/Green_Secrets" }, picTip: "WHAT GAVE IT LIFE.", desc: "AN OTHERWORLDLY ENTITY, MAKING ITS WAT HERE. IT IS NOT CLEAR WHAT IT DESIRES HERE, BUT IT IS NOT HERE TO HELP. THIS CREATURE DOESN'T NEED TO UTILIZE SIMPLE WEAPONRY FOR IT HAS ITS OWN POWERS TO DECIMATE YOU. THE GREEN MASK IS ODDLY TIED TO IT, BUT WHAT DO THEY HAVE TO DO WITH EACH OTHER?\n\nITS LIGHTNING BOLTS CAN ZAP YOU TO ASHES, KEEPING YOU IN PLACE EVEN IF YOU LIVE. ITS METEORS FROM ABOVE MAKE YOU ASHES INSTAANATLY. ITS THUNDERSTORM CAN ZONE YOU OFF EASILY, KEEPING YOUR HANDS TIED. AND ITS STRANGE GREEN BRICKS CAN EASILY MESS YOU UP. THERE IS NO RUNNING FROM IT. IT WILL ALWAYS BE WITH YOU. WITH ALL THAT BEING SAID, IT'S BETTER TO ACCEPT YOUR DEMISE WITH DIGNITY.\n\nBUT YOU DON'T LIKE DOING THAT. YOU WILL TRY. AND TRY. AND TRY. TO BEAT IT, DESPITE THE OVERWHELMING UNFAIR CHANCES YOU'VE GOT. JUST LIKE YOU'VE DONE WITH EVERYONE ELSE. YOU KNOW THIS FORCE OF NATURE IS BEYOND YOUR CAPABILITIES, THAT SOMEONE ELSE BETTER CAN FIT KILLING IT. BUT YOU WANT TO DO IT WITH YOUR OWN HANDS AND RELISH IN THE VICTORY. BUT REMEMBER. WHEN YOU ARE SHOT DOWN ONCE AGAIN, WHEN YOU CRUMBLE BENEATH IT, THAT'S JUST ANOTHER OUTCOME YOU COULD LEFT IT AT.\n\nTHIS ANOMALY STEMS FROM A LEGEND, A POEM. THOUGH, THAT IS LOST TO TIME, UNRECOVERABLE TO THE OUTSIDERS. HOWEVER, IN OTHER PLACES, IT MAY BE THERE. IF YOU SEARCH DEEP ENOUGH, YOU CAN FIND IT. YOU CAN UNDERSTAND IT. AND SEE WHAT IT REALLY WANTS, WHAT IT REALLY MEANS. BUT TIE UP YOUR LOOSE ENDS HERE FIRST, DO NOT ABANDON FORGOTTEN PLANS.", descWiki: "Green Secrets" })
    ]}
  ],

  documents: [
    { name: "Locations", kind: "location", entries: [
      "Wooden Cottage", "Watchtower", "Creepy Glass", "Doe's House", "Metrostation",
      "Swamp", "Maintenance Park", "E3K Mall", "Suburban?", "Awesome Apartments",
      "The Lake", "The City", "Civilian Outpost #4", "Robinson Residence",
      "The Origins", "Mill", "Sons Apartment", "Library", "FunkTown", "Sewers",
      "John M4 House", "William's Warehouse", "Restaurant"
    ]},
    { name: "Notes", kind: "note", entries: [
      ["Sewer maintenance", { img: "images/docs/sewer-maintenance.webp" }], ["Mines Note #3", { img: "images/docs/mines-note-3.webp" }], ["Paxton's letter", { img: "images/docs/paxtons-letter.webp" }],
      ["Mines Note #5", { img: "images/docs/mines-note-5.webp" }], ["Evacuation Day", { img: "images/docs/evacuation-day.webp" }]
    ]},
    { name: "Misc", kind: "misc", entries: [
      ["Green Tape", { img: "images/docs/green-tape.webp", tape: { title: "Paradise Falls", src: "sounds/docs/paradise-falls.mp3" } }], "Fiona's Diary", "Resume #451"
    ]}
  ]
};
