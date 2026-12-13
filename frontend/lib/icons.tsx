'use client';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheck, faMapMarkerAlt, faPlus, faTag, faTruck, faLock,
  faArrowRight, faHeart, faShoppingBag, faSlidersH, faX, faStar,
  faBox, faDollarSign, faSearchPlus, faSignOutAlt, faUser, faUsers, faEye, faEyeSlash,
  faChevronDown, faExternalLinkAlt, faMinus,
  faChevronRight, faTrash, faBars, faShieldHalved, faSyncAlt,
  faDownload, faPencilAlt, faUserPlus, faSearch, faChartPie,
  faWarehouse, faLayerGroup, faPercent, faUndo, faImage as faImageIcon,
  faChartBar, faCog, faShield, faArrowLeft, faEdit as faEditIcon,
  faClipboard, faList, faCalendarAlt, faBell as faBellReg,
  faEnvelope, faPhone, faGlobe, faHome, faArrowUp, faArrowDown,
  faExclamationTriangle, faExclamationCircle, faInfoCircle,
  faQuestionCircle, faSave, faPrint, faFilter, faSort,
  faSortAlphaUp, faSortAlphaDown, faSortAmountUp, faSortAmountDown,
  faTh, faThLarge, faThList, faVideo, faMusic, faPlay, faPause,
  faStop, faBroadcastTower, faWifi, faPlug,
  faBatteryFull, faBatteryHalf, faBatteryEmpty,
  faSun, faMoon, faClock,
} from '@fortawesome/free-solid-svg-icons';
import { faUser as faUserReg, faBell as faBellRegIcon } from '@fortawesome/free-regular-svg-icons';

// Drop-in replacements for lucide-react icons using Font Awesome
export const Check = (props: any) => <FontAwesomeIcon icon={faCheck} {...props} />;
export const MapPin = (props: any) => <FontAwesomeIcon icon={faMapMarkerAlt} {...props} />;
export const Plus = (props: any) => <FontAwesomeIcon icon={faPlus} {...props} />;
export const Tag = (props: any) => <FontAwesomeIcon icon={faTag} {...props} />;
export const Truck = (props: any) => <FontAwesomeIcon icon={faTruck} {...props} />;
export const Lock = (props: any) => <FontAwesomeIcon icon={faLock} {...props} />;
export const ArrowRight = (props: any) => <FontAwesomeIcon icon={faArrowRight} {...props} />;
export const ChevronRight = (props: any) => <FontAwesomeIcon icon={faChevronRight} {...props} />;
export const Heart = (props: any) => <FontAwesomeIcon icon={faHeart} {...props} />;
export const ShoppingBag = (props: any) => <FontAwesomeIcon icon={faShoppingBag} {...props} />;
export const SlidersHorizontal = (props: any) => <FontAwesomeIcon icon={faSlidersH} {...props} />;
export const X = (props: any) => <FontAwesomeIcon icon={faX} {...props} />;
export const Star = (props: any) => <FontAwesomeIcon icon={faStar} {...props} />;
export const Package = (props: any) => <FontAwesomeIcon icon={faBox} {...props} />;
export const CircleDollarSign = (props: any) => <FontAwesomeIcon icon={faDollarSign} {...props} />;
export const ZoomIn = (props: any) => <FontAwesomeIcon icon={faSearchPlus} {...props} />;
export const LogOut = (props: any) => <FontAwesomeIcon icon={faSignOutAlt} {...props} />;
export const User = (props: any) => <FontAwesomeIcon icon={faUser} {...props} />;
export const Users = (props: any) => <FontAwesomeIcon icon={faUsers} {...props} />;
export const UsersRound = (props: any) => <FontAwesomeIcon icon={faUsers} {...props} />;
export const Eye = (props: any) => <FontAwesomeIcon icon={faEye} {...props} />;
export const EyeOff = (props: any) => <FontAwesomeIcon icon={faEyeSlash} {...props} />;
export const ChevronDown = (props: any) => <FontAwesomeIcon icon={faChevronDown} {...props} />;
export const ArrowUpRight = (props: any) => <FontAwesomeIcon icon={faExternalLinkAlt} {...props} />;
export const Sparkle = (props: any) => <FontAwesomeIcon icon={faStar} {...props} />;
export const Minus = (props: any) => <FontAwesomeIcon icon={faMinus} {...props} />;
export const Trash2 = (props: any) => <FontAwesomeIcon icon={faTrash} {...props} />;
export const Menu = (props: any) => <FontAwesomeIcon icon={faBars} {...props} />;
export const ShieldCheck = (props: any) => <FontAwesomeIcon icon={faShieldHalved} {...props} />;
export const RefreshCw = (props: any) => <FontAwesomeIcon icon={faSyncAlt} {...props} />;
export const Download = (props: any) => <FontAwesomeIcon icon={faDownload} {...props} />;
export const Pencil = (props: any) => <FontAwesomeIcon icon={faPencilAlt} {...props} />;
export const UserPlus = (props: any) => <FontAwesomeIcon icon={faUserPlus} {...props} />;
export const Search = (props: any) => <FontAwesomeIcon icon={faSearch} {...props} />;
export const LayoutDashboard = (props: any) => <FontAwesomeIcon icon={faChartPie} {...props} />;
export const Warehouse = (props: any) => <FontAwesomeIcon icon={faWarehouse} {...props} />;
export const Layers = (props: any) => <FontAwesomeIcon icon={faLayerGroup} {...props} />;
export const BadgePercent = (props: any) => <FontAwesomeIcon icon={faPercent} {...props} />;
export const RotateCcw = (props: any) => <FontAwesomeIcon icon={faUndo} {...props} />;
export const Image = (props: any) => <FontAwesomeIcon icon={faImageIcon} {...props} />;
export const BarChart3 = (props: any) => <FontAwesomeIcon icon={faChartBar} {...props} />;
export const Settings = (props: any) => <FontAwesomeIcon icon={faCog} {...props} />;
export const Shield = (props: any) => <FontAwesomeIcon icon={faShield} {...props} />;
export const ArrowLeft = (props: any) => <FontAwesomeIcon icon={faArrowLeft} {...props} />;
export const Edit = (props: any) => <FontAwesomeIcon icon={faEditIcon} {...props} />;
export const Times = (props: any) => <FontAwesomeIcon icon={faX} {...props} />;
export const Clipboard = (props: any) => <FontAwesomeIcon icon={faClipboard} {...props} />;
export const List = (props: any) => <FontAwesomeIcon icon={faList} {...props} />;
export const Calendar = (props: any) => <FontAwesomeIcon icon={faCalendarAlt} {...props} />;
export const Bell = (props: any) => <FontAwesomeIcon icon={faBellRegIcon} {...props} />;
export const Envelope = (props: any) => <FontAwesomeIcon icon={faEnvelope} {...props} />;
export const Phone = (props: any) => <FontAwesomeIcon icon={faPhone} {...props} />;
export const Globe = (props: any) => <FontAwesomeIcon icon={faGlobe} {...props} />;
export const Home = (props: any) => <FontAwesomeIcon icon={faHome} {...props} />;
export const ArrowUp = (props: any) => <FontAwesomeIcon icon={faArrowUp} {...props} />;
export const ArrowDown = (props: any) => <FontAwesomeIcon icon={faArrowDown} {...props} />;
export const ExclamationTriangle = (props: any) => <FontAwesomeIcon icon={faExclamationTriangle} {...props} />;
export const ExclamationCircle = (props: any) => <FontAwesomeIcon icon={faExclamationCircle} {...props} />;
export const InfoCircle = (props: any) => <FontAwesomeIcon icon={faInfoCircle} {...props} />;
export const QuestionCircle = (props: any) => <FontAwesomeIcon icon={faQuestionCircle} {...props} />;
export const Save = (props: any) => <FontAwesomeIcon icon={faSave} {...props} />;
export const Print = (props: any) => <FontAwesomeIcon icon={faPrint} {...props} />;
export const Filter = (props: any) => <FontAwesomeIcon icon={faFilter} {...props} />;
export const Sort = (props: any) => <FontAwesomeIcon icon={faSort} {...props} />;
export const Th = (props: any) => <FontAwesomeIcon icon={faTh} {...props} />;
export const ThLarge = (props: any) => <FontAwesomeIcon icon={faThLarge} {...props} />;
export const ThList = (props: any) => <FontAwesomeIcon icon={faThList} {...props} />;
export const Video = (props: any) => <FontAwesomeIcon icon={faVideo} {...props} />;
export const Music = (props: any) => <FontAwesomeIcon icon={faMusic} {...props} />;
export const Play = (props: any) => <FontAwesomeIcon icon={faPlay} {...props} />;
export const Pause = (props: any) => <FontAwesomeIcon icon={faPause} {...props} />;
export const Stop = (props: any) => <FontAwesomeIcon icon={faStop} {...props} />;
export const Sun = (props: any) => <FontAwesomeIcon icon={faSun} {...props} />;
export const Moon = (props: any) => <FontAwesomeIcon icon={faMoon} {...props} />;
export const Clock = (props: any) => <FontAwesomeIcon icon={faClock} {...props} />;
