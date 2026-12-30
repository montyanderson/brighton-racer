// A small inline print for the loading screen. It appears with the
// entry module, even if the main bundle or the font is still in transit.
export function shoreline() {
  return `<svg class="shore" viewBox="0 0 1440 400" preserveAspectRatio="none" color="#091e2d" aria-hidden="true">
    <defs>
      <linearGradient id="tide" x2="0" y2="1">
        <stop stop-color="#185164"/><stop offset=".32" stop-color="#0d3446"/><stop offset="1" stop-color="#071520"/>
      </linearGradient>
      <pattern id="piers" width="38" height="74" patternUnits="userSpaceOnUse" y="121">
        <path fill="none" stroke="currentColor" stroke-width="2" d="M0 0L38 69M38 0L0 69M0 14H38M0 42H38"/>
        <path stroke="currentColor" stroke-width="6" d="M2 0V74"/>
      </pattern>
      <pattern id="lights" width="12" height="9" patternUnits="userSpaceOnUse">
        <rect width="7" height="5" fill="#fac558"/>
      </pattern>
      <path id="kiosk" d="M-20 0V-22L-24 -23V-25L-18 -28Q0 -33 0 -51Q0 -33 18 -28L24 -25V-23L20 -22V0Z"/>
      <path id="lamp" d="M0 0V-27M-5 -23H5M0 -31V-35" stroke="currentColor" stroke-width="2.4"/>
      <g id="pier">
        <path fill="url(#piers)" d="M-60 117H1035V181H-60Z"/>
        <path d="M-60 111H1057V122H-60Z M-50 108H1055V111H-50Z"/>
        <path stroke="currentColor" stroke-width="2" fill="none" d="M-60 102H1055V112H-60Z"/>
        ${Array.from({ length: 16 }, (_, i) => `<use href="#lamp" x="${48 + i * 66}" y="112"/>`).join('')}
        <use href="#kiosk" x="362" y="110"/><use href="#kiosk" x="542" y="110"/>
        <path d="M628 110V76L617 74L660 62L682 57L706 62L747 74L736 76V110Z"/>
        <path d="M644 66Q642 47 662 39Q680 30 682 11Q685 30 702 39Q721 47 719 66Z"/>
        <path d="M681 40V3L700 7L683 11V40Z"/>
        <use href="#kiosk" x="628" y="110"/><use href="#kiosk" x="735" y="110"/>
        <path fill="none" stroke="currentColor" stroke-width="2" d="M108 74Q216 111 318 84Q403 107 546 65M546 65Q590 89 628 66M738 69Q766 85 837 48"/>
        <path fill="url(#lights)" d="M619 92H744V103H619Z"/>
        <use href="#kiosk" x="953" y="110"/><use href="#kiosk" x="1003" y="110"/>
        <path fill="none" stroke="currentColor" stroke-width="3" d="M777 111V86L846 50L887 89V112M804 111V74M824 111V65M844 111V52M864 111V69"/>
        <path fill="none" stroke="currentColor" stroke-width="5" d="M777 79L837 48Q847 42 856 50L900 88"/>
      </g>
    </defs>
    <path fill="#fbe2ab" opacity=".65" d="M31 30L240 28L173 33H68ZM111 21H303L208 24ZM918 20H1123L1002 23ZM1005 32H1387L1222 36L1090 35ZM842 45H1017L921 47Z"/>
    <path fill="#405562" d="M0 117Q150 82 284 119T530 125T753 134Q944 153 1044 161L1440 174H0Z"/>
    <path fill="#465e6a" d="M113 115L172 76V96L194 75V110H230V78H327V126ZM552 120H578V101H593V86H597V101H612V115H872V131H963V162H559Z"/>
    <path fill="#243e4d" d="M0 99H50V42H65V68H91V81H125V93H157V112H179V91H197V74H223V111H292V101H316V114H349V122H391V97H424V113H448V128H469V85H494V126H521V118H572V130H622V124H678V139H734L860 162L1220 174H0Z"/>
    <path fill="#173345" d="M410 130L411 1H416L418 132Z"/>
    <ellipse fill="#173345" cx="414" cy="56" rx="18" ry="8"/>
    <path fill="#f3b96b" d="M398 55H430L427 53H402Z"/>
    <path fill="url(#tide)" d="M0 169H1440V400H0Z"/>
    <path fill="#ffd482" d="M795 170H1378L1111 173L1137 176H903L1022 179L865 181L982 183L929 186L1133 184L1085 181L1216 179L1173 176L1303 174H1440V169ZM967 189H1162L1044 191L1117 193H900L1020 191ZM1022 199H1203L1097 201ZM924 204H1109L1026 206Z"/>
    <use href="#pier" transform="translate(0 315) scale(1 -.83)" color="#061b2b" fill="#061b2b" opacity=".35"/>
    <use href="#pier" fill="#091e2d" color="#091e2d"/>
    <path fill="#ffd784" d="M548 187H734L647 190ZM698 195H766L721 197ZM621 201H710L667 203ZM461 214H581L503 216ZM1075 222H1257L1110 224Z"/>
    <path fill="#071520" d="M0 145L240 172L296 182L231 189L477 211L202 210L391 220L619 244L453 247L682 260L996 298L1440 338V410H0Z"/>
  </svg>`
}
