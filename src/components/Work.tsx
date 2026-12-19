import { useEffect, useRef, useState, type PointerEvent } from "react";
import { FaGithub } from "react-icons/fa";
import { MdAdd, MdArrowBack, MdArrowForward, MdArrowOutward, MdClose } from "react-icons/md";
import type { WorkMonitor } from "./utils/workMonitor";
import "./styles/Work.css";

const icons: Record<string, string> = {
  react: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill="none"><circle cx="12" cy="12" r="2.05" fill="#61DAFB"/><ellipse cx="12" cy="12" rx="10" ry="3.8" stroke="#61DAFB" stroke-width="1.1"/><ellipse cx="12" cy="12" rx="10" ry="3.8" stroke="#61DAFB" stroke-width="1.1" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="3.8" stroke="#61DAFB" stroke-width="1.1" transform="rotate(120 12 12)"/></svg>`,
  nextjs: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><g clip-path="url(#clip0)"><path d="M11.2141 0.00645944C11.1625 0.0111515 10.9982 0.0275738 10.8504 0.039304C7.44164 0.346635 4.24868 2.18593 2.22639 5.01291C1.10029 6.58476 0.380059 8.36775 0.107918 10.2563C0.0117302 10.9156 0 11.1103 0 12.0041C0 12.898 0.0117302 13.0927 0.107918 13.7519C0.760117 18.2587 3.96716 22.0452 8.31672 23.4481C9.0956 23.6991 9.91672 23.8704 10.8504 23.9736C11.2141 24.0135 12.7859 24.0135 13.1496 23.9736C14.7613 23.7953 16.1267 23.3965 17.4733 22.7091C17.6798 22.6035 17.7196 22.5754 17.6915 22.5519C17.6727 22.5378 16.793 21.3578 15.7372 19.9314L13.8182 17.339L11.4135 13.7801C10.0903 11.8235 9.00176 10.2235 8.99238 10.2235C8.98299 10.2211 8.97361 11.8024 8.96891 13.7331C8.96188 17.1138 8.95953 17.2499 8.9173 17.3296C8.85631 17.4446 8.80938 17.4915 8.71085 17.5431C8.63578 17.5807 8.57009 17.5877 8.21584 17.5877H7.80997L7.70205 17.5197C7.63167 17.4751 7.58006 17.4164 7.54487 17.3484L7.4956 17.2428L7.50029 12.539L7.50733 7.83285L7.58006 7.74136C7.6176 7.69209 7.69736 7.62875 7.75367 7.59825C7.84985 7.55133 7.88739 7.54664 8.29325 7.54664C8.77185 7.54664 8.85161 7.5654 8.97595 7.70147C9.01114 7.73901 10.3132 9.7003 11.871 12.0628C13.4287 14.4252 15.5589 17.651 16.6053 19.2346L18.5056 22.1132L18.6018 22.0499C19.4534 21.4962 20.3543 20.7079 21.0674 19.8868C22.5853 18.1437 23.5636 16.0182 23.8921 13.7519C23.9883 13.0927 24 12.898 24 12.0041C24 11.1103 23.9883 10.9156 23.8921 10.2563C23.2399 5.74957 20.0328 1.96306 15.6833 0.560125C14.9161 0.311445 14.0997 0.140184 13.1848 0.036958C12.9595 0.0134976 11.4088 -0.0123089 11.2141 0.00645944ZM16.1267 7.26511C16.2393 7.32142 16.3308 7.42933 16.3636 7.54194C16.3824 7.60294 16.3871 8.90734 16.3824 11.8469L16.3754 16.0651L15.6317 14.9249L14.8856 13.7848V10.7185C14.8856 8.73608 14.895 7.62171 14.9091 7.56775C14.9466 7.43637 15.0287 7.33315 15.1413 7.27215C15.2375 7.22288 15.2727 7.21819 15.6411 7.21819C15.9883 7.21819 16.0493 7.2135 16.1267 7.26511Z" fill="white"/></g></svg>`,
  typescript: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none"><path fill-rule="nonzero" clip-rule="nonzero" d="M0 1.75C0 0.783501 0.783502 0 1.75 0H14.25C15.2165 0 16 0.783502 16 1.75V3.75C16 4.16421 15.6642 4.5 15.25 4.5C14.8358 4.5 14.5 4.16421 14.5 3.75V1.75C14.5 1.61193 14.3881 1.5 14.25 1.5H1.75C1.61193 1.5 1.5 1.61193 1.5 1.75V14.25C1.5 14.3881 1.61193 14.5 1.75 14.5H15.25C15.6642 14.5 16 14.8358 16 15.25C16 15.6642 15.6642 16 15.25 16H1.75C0.783501 16 0 15.2165 0 14.25V1.75ZM4.75 6.5C4.75 6.08579 5.08579 5.75 5.5 5.75H9.25C9.66421 5.75 10 6.08579 10 6.5C10 6.91421 9.66421 7.25 9.25 7.25H8.25V12.5C8.25 12.9142 7.91421 13.25 7.5 13.25C7.08579 13.25 6.75 12.9142 6.75 12.5V7.25H5.5C5.08579 7.25 4.75 6.91421 4.75 6.5ZM11.2757 6.58011C11.6944 6.08164 12.3507 5.75 13.25 5.75C14.0849 5.75 14.7148 6.03567 15.1394 6.48481C15.4239 6.78583 15.4105 7.26052 15.1095 7.54505C14.8085 7.82958 14.3338 7.81621 14.0493 7.51519C13.9394 7.39898 13.7204 7.25 13.25 7.25C12.7493 7.25 12.5306 7.41836 12.4243 7.54489C12.2934 7.70065 12.25 7.896 12.25 8C12.25 8.104 12.2934 8.29935 12.4243 8.45511C12.5306 8.58164 12.7493 8.75 13.25 8.75C13.3257 8.75 13.3988 8.76121 13.4676 8.78207C14.1307 8.87646 14.6319 9.17251 14.9743 9.58011C15.3684 10.0493 15.5 10.604 15.5 11C15.5 11.396 15.3684 11.9507 14.9743 12.4199C14.5556 12.9184 13.8993 13.25 13 13.25C12.1651 13.25 11.5352 12.9643 11.1106 12.5152C10.8261 12.2142 10.8395 11.7395 11.1405 11.4549C11.4415 11.1704 11.9162 11.1838 12.2007 11.4848C12.3106 11.601 12.5296 11.75 13 11.75C13.5007 11.75 13.7194 11.5816 13.8257 11.4551C13.9566 11.2993 14 11.104 14 11C14 10.896 13.9566 10.7007 13.8257 10.5449C13.7194 10.4184 13.5007 10.25 13 10.25C12.9243 10.25 12.8512 10.2388 12.7824 10.2179C12.1193 10.1235 11.6181 9.82749 11.2757 9.41989C10.8816 8.95065 10.75 8.396 10.75 8C10.75 7.604 10.8816 7.04935 11.2757 6.58011Z" fill="#3178C6"/></svg>`,
  javascript: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none"><rect x="2" y="2" width="28" height="28" fill="#FFCA28"/><path d="M19 25.2879L21.0615 23.9237C21.2231 24.4313 22.2462 25.6368 23.5385 25.6368C24.8308 25.6368 25.4308 24.931 25.4308 24.463C25.4308 23.1878 24.1112 22.7382 23.4774 22.5223C23.374 22.4871 23.289 22.4581 23.2308 22.4328C23.2009 22.4198 23.1558 22.4025 23.0979 22.3804C22.393 22.1111 19.7923 21.1175 19.7923 18.2373C19.7923 15.065 22.8538 14.7002 23.5462 14.7002C23.9991 14.7002 26.1769 14.7557 27.2615 16.7939L25.2615 18.1898C24.8231 17.3015 24.0946 17.0081 23.6462 17.0081C22.5385 17.0081 22.3077 17.8201 22.3077 18.1898C22.3077 19.227 23.5112 19.6919 24.5273 20.0844C24.7932 20.1871 25.0462 20.2848 25.2615 20.3866C26.3692 20.91 28 21.7666 28 24.463C28 25.8136 26.8672 28.0002 24.0154 28.0002C20.1846 28.0002 19.1692 25.7003 19 25.2879Z" fill="#3E3E3E"/><path d="M9 25.5587L11.1487 24.1953C11.317 24.7026 11.9713 25.638 12.9205 25.638C13.8698 25.638 14.3557 24.663 14.3557 24.1953V15.0002H16.9982V24.1953C17.041 25.4636 16.3376 28.0002 13.2332 28.0002C10.379 28.0002 9.19242 26.3039 9 25.5587Z" fill="#3E3E3E"/></svg>`,
  tailwind: `<svg xmlns="http://www.w3.org/2000/svg" role="img" viewBox="0 0 24 24"><path d="M12.001,4.8c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 C13.666,10.618,15.027,12,18.001,12c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C16.337,6.182,14.976,4.8,12.001,4.8z M6.001,12c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 c1.177,1.194,2.538,2.576,5.512,2.576c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C10.337,13.382,8.976,12,6.001,12z" fill="#38BDF8"/></svg>`,
  html5: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><path fill="#E44D26" d="M19.037 113.876L9.032 1.661h109.936l-10.016 112.198-45.019 12.48z"/><path fill="#F16529" d="M64 116.8l36.378-10.086 8.559-95.878H64z"/><path fill="#EBEBEB" d="M64 52.455H45.788L44.53 38.361H64V24.599H29.489l.33 3.692 3.382 37.927H64zm0 35.743l-.061.017-15.327-4.14-.979-10.975H33.816l1.928 21.609 28.193 7.826.063-.017z"/><path fill="#fff" d="M63.952 52.455v13.763h16.947l-1.597 17.849-15.35 4.143v14.319l28.215-7.82.207-2.325 3.234-36.233.335-3.696h-3.708zm0-27.856v13.762h33.244l.276-3.092.628-6.978.329-3.692z"/></svg>`,
  css3: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><path fill="#1572B6" d="M18.814 114.123L8.76 1.352h110.48l-10.064 112.754-45.243 12.543-45.119-12.526z"/><path fill="#33A9DC" d="M64.001 117.062l36.559-10.136 8.601-96.354h-45.16v106.49z"/><path fill="#fff" d="M64.001 51.429h18.302l1.264-14.163H64.001V23.435h34.682l-.332 3.711-3.4 38.114h-30.95V51.429z"/><path fill="#EBEBEB" d="M64.083 87.349l-.061.018-15.403-4.159-.985-11.031H33.752l1.937 21.717 28.331 7.863.063-.018v-14.39z"/><path fill="#fff" d="M81.127 64.675l-1.666 18.522-15.426 4.164v14.39l28.354-7.858.208-2.337 2.406-26.881H81.127z"/><path fill="#EBEBEB" d="M64.048 23.435v13.831H30.64l-.277-3.108-.63-7.012-.331-3.711h34.646zm-.047 27.996v13.831H48.792l-.277-3.108-.631-7.012-.33-3.711h16.447z"/></svg>`,
  firebase: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M5.8,24.6l.17-.237L13.99,9.149l.017-.161L10.472,2.348a.656.656,0,0,0-1.227.207Z" fill="#ffc24a"/><path d="M5.9,24.42l.128-.25L13.965,9.114,10.439,2.448a.6.6,0,0,0-1.133.206Z" fill="#ffa712"/><path d="M16.584,14.01l2.632-2.7L16.583,6.289a.678.678,0,0,0-1.195,0L13.981,8.971V9.2Z" fill="#f4bd62"/><path d="M16.537,13.9l2.559-2.62L16.537,6.4a.589.589,0,0,0-1.074-.047L14.049,9.082l-.042.139Z" fill="#ffa50e"/><polygon points="5.802 24.601 5.879 24.523 6.158 24.41 16.418 14.188 16.548 13.834 13.989 8.956 5.802 24.601" fill="#f6820c"/><path d="M16.912,29.6a1.927,1.927,0,0,1-1.878,0L5.876,24.522,5.8,24.6l9.233,5.155a1.927,1.927,0,0,0,1.878,0L26.2,24.577l-.023-.14Z" fill="#eeab37"/><path d="M16.912,29.756,26.2,24.577,23.546,8.246A.635.635,0,0,0,22.471,7.9L5.8,24.6l9.233,5.155a1.927,1.927,0,0,0,1.878,0" fill="#fde068"/><path d="M26.115,24.534,23.483,8.326a.557.557,0,0,0-.967-.353L5.9,24.569l9.131,5.1a1.912,1.912,0,0,0,1.863,0Z" fill="#fcca3f"/></svg>`,
  vite: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none"><path d="M29.8836 6.146L16.7418 29.6457c-.2714.4851-.9684.488-1.2439.0052L2.0956 6.1482c-.3-.5262.1498-1.1635.746-1.057l13.156 2.3516a.7144.7144 0 00.2537-.0004l12.8808-2.3478c.5942-.1083 1.0463.5241.7515 1.0513z" fill="url(#paint0_linear)"/><path d="M22.2644 2.0069l-9.7253 1.9056a.3571.3571 0 00-.2879.3294l-.5982 10.1038c-.014.238.2045.4227.4367.3691l2.7077-.6248c.2534-.0585.4823.1647.4302.4194l-.8044 3.9393c-.0542.265.1947.4918.4536.4132l1.6724-.5082c.2593-.0787.5084.1487.4536.414l-1.2784 6.1877c-.08.387.4348.598.6495.2662L16.5173 25 24.442 9.1848c.1327-.2648-.096-.5667-.387-.5106l-2.787.5379c-.262.0505-.4848-.1934-.4109-.4497l1.8191-6.306c.074-.2568-.1496-.5009-.4118-.4495z" fill="url(#paint1_linear)"/><defs><linearGradient id="paint0_linear" x1="6.0002" y1="32.9999" x2="235" y2="344" gradientUnits="userSpaceOnUse" gradientTransform="matrix(.07142 0 0 .07142 1.3398 1.8944)"><stop stop-color="#41D1FF"/><stop offset="1" stop-color="#BD34FE"/></linearGradient><linearGradient id="paint1_linear" x1="194.651" y1="8.8182" x2="236.076" y2="292.989" gradientUnits="userSpaceOnUse" gradientTransform="matrix(.07142 0 0 .07142 1.3398 1.8944)"><stop stop-color="#FFEA83"/><stop offset=".0833" stop-color="#FFDD35"/><stop offset="1" stop-color="#FFA800"/></linearGradient></defs></svg>`,
  python: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none"><path d="M15.885 2C8.292 2 8.738 5.405 8.738 5.405l.008 3.533h7.32v1.063H6.31S2 9.68 2 16.018c0 6.34 3.727 6.13 3.727 6.13h2.227v-2.933s-.12-3.727 3.667-3.727h6.333s3.547.057 3.547-3.44V5.665S21.857 2 15.885 2zm-4.155 3.14a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5z" fill="#3776AB"/><path d="M16.115 30c7.593 0 7.147-3.405 7.147-3.405l-.008-3.533h-7.32v-1.063H25.69S30 22.32 30 15.982c0-6.34-3.727-6.13-3.727-6.13h-2.227v2.933s.12 3.727-3.667 3.727h-6.333s-3.547-.057-3.547 3.44v5.847S10.143 30 16.115 30zm4.155-3.14a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z" fill="#FFD43B"/></svg>`,
  puppeteer: `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="800px" height="800px" viewBox="-63.5 0 383 383" version="1.1" preserveAspectRatio="xMidYMid"><g><path d="M253.4216,214.246117 L2.1916,214.246117 L2.1916,200.078117 C2.1916,190.558117 9.9086,182.841117 19.4276,182.841117 L236.1846,182.841117 C245.7046,182.841117 253.4216,190.558117 253.4216,200.078117 L253.4216,214.246117 Z" fill="#DFDEDF"></path><path d="M235.9192,378.552817 L19.6932,378.552817 C10.0272,378.552817 2.1912,370.716817 2.1912,361.050817 L2.1912,214.245817 L253.4212,214.245817 L253.4212,361.050817 C253.4212,370.716817 245.5862,378.552817 235.9192,378.552817" fill="#FFFFFF"></path><path d="M250.302,211.397517 L250.302,198.691517 C250.302,191.190517 244.222,185.109517 236.721,185.109517 L19.279,185.109517 C11.778,185.109517 5.698,191.190517 5.698,198.691517 L5.698,211.397517 L250.302,211.397517 Z M250.302,362.866517 L250.302,217.095517 L5.698,217.095517 L5.698,362.866517 C5.698,370.367517 11.778,376.447517 19.279,376.447517 L236.721,376.447517 C244.222,376.447517 250.302,370.367517 250.302,362.866517 Z M20.554,179.412517 L21.4,170.176517 L17.808,179.486517 C18.295,179.449517 18.782,179.412517 19.279,179.412517 L20.554,179.412517 Z M233.955,163.842517 L235.209,179.412517 L236.721,179.412517 C237.53,179.412517 238.322,179.478517 239.105,179.575517 L233.955,163.842517 Z M251.202,186.006517 C254.179,189.400517 256,193.832517 256,198.691517 L256,362.866517 C256,373.497517 247.351,382.145517 236.721,382.145517 L19.279,382.145517 C8.649,382.145517 -8.52651283e-14,373.497517 -8.52651283e-14,362.866517 L-8.52651283e-14,198.691517 C-8.52651283e-14,193.539517 2.043,188.864517 5.347,185.401517 L24.567,135.584517 L32.948,44.0305167 L42.404,44.8955167 L34.852,127.387517 L37.512,128.413517 L33.902,137.771517 L30.09,179.412517 L225.683,179.412517 L214.829,44.6675167 L224.293,43.9045167 L230.695,123.373517 L230.699,123.372517 L251.202,186.006517 Z M21.1565,194.396517 C23.5325,194.396517 25.4585,196.322517 25.4585,198.698517 C25.4585,201.074517 23.5325,203.000517 21.1565,203.000517 C18.7805,203.000517 16.8545,201.074517 16.8545,198.698517 C16.8545,196.322517 18.7805,194.396517 21.1565,194.396517 Z M35.8645,194.396517 C38.2405,194.396517 40.1665,196.322517 40.1665,198.698517 C40.1665,201.074517 38.2405,203.000517 35.8645,203.000517 C33.4885,203.000517 31.5625,201.074517 31.5625,198.698517 C31.5625,196.322517 33.4885,194.396517 35.8645,194.396517 Z M50.1091,194.396517 C52.4851,194.396517 54.4111,196.322517 54.4111,198.698517 C54.4111,201.074517 52.4851,203.000517 50.1091,203.000517 C47.7331,203.000517 45.8071,201.074517 45.8071,198.698517 C45.8071,196.322517 47.7331,194.396517 50.1091,194.396517 Z" fill="#000000"></path><polygon fill="#00D8A2" points="211.0954 132.638217 241.8364 117.797217 241.8364 102.957217 170.8134 69.0352167 241.8364 32.4642167 241.8364 18.1542167 212.1554 4.37321674 128.0594 46.2442167 42.5494 4.37321674 14.9884 19.2142167 14.9884 31.9342167 81.7704 68.5052167 14.9884 102.427217 14.9884 117.797217 43.6094 132.638217 128.4124 89.1762167"></polygon><path d="M214.9494,126.584517 L214.9494,120.192517 L238.0894,108.201517 L238.0894,115.381517 L214.9494,126.584517 Z M16.8504,108.033517 L39.2104,120.869517 L39.2104,125.979517 L16.8504,114.667517 L16.8504,108.033517 Z M131.3834,81.0395167 L208.3024,119.044517 L208.3024,126.686517 L131.3834,87.2815167 L131.3834,81.0395167 Z M45.8574,120.156517 L124.7364,81.0475167 L124.7364,87.2795167 L45.8574,127.187517 L45.8574,120.156517 Z M101.7094,56.2515167 L21.8874,17.7135167 L42.5614,7.20651674 L128.0594,51.5295167 L212.1264,7.22551674 L233.5304,18.1885167 L155.6894,57.3625167 C152.5774,58.9285167 152.5824,63.3735167 155.6974,64.9325167 L232.7354,103.489517 L212.7674,113.836517 L128.0594,70.4335167 L41.8534,114.722517 L22.1644,103.419517 L101.7534,63.8575167 C104.9064,62.2905167 104.8804,57.7825167 101.7094,56.2515167 L101.7094,56.2515167 Z M17.8444,30.7705167 L17.8444,23.7565167 L92.2904,60.8985167 L84.7644,63.9055167 L17.8444,30.7705167 Z M170.4984,64.3185167 C170.3964,64.2565167 163.3684,60.9405167 163.3684,60.9405167 L238.0894,23.3355167 L238.0894,30.3805167 L170.4984,64.3185167 Z M177.9774,68.0015167 L243.6524,35.0255167 C244.3174,34.6915167 244.7374,34.0105167 244.7374,33.2665167 L244.7374,17.6635167 C244.7374,16.9245167 244.3234,16.2485167 243.6664,15.9115167 L213.0334,0.221516741 C212.4724,-0.0654832591 211.8074,-0.0664832591 211.2454,0.218516741 L128.9424,41.9825167 C128.3874,42.2645167 127.7314,42.2675167 127.1734,41.9885167 L43.4204,0.206516741 C42.8634,-0.0714832591 42.2064,-0.0684832591 41.6504,0.213516741 L11.2794,15.6475167 C10.6184,15.9835167 10.2024,16.6615167 10.2024,17.4025167 L10.2024,33.2575167 C10.2024,34.0065167 10.6274,34.6905167 11.2994,35.0225167 L77.2504,67.6065167 L11.6044,100.201517 C10.9474,100.528517 10.5254,101.193517 10.5124,101.928517 L10.2254,117.519517 C10.2114,118.274517 10.6314,118.970517 11.3044,119.311517 L42.8414,135.267517 C43.3984,135.548517 44.0554,135.549517 44.6134,135.269517 L127.1714,93.8145167 C127.7294,93.5335167 128.3884,93.5355167 128.9464,93.8185167 L210.4754,135.272517 C211.0234,135.550517 211.6704,135.557517 212.2244,135.289517 L243.6264,120.086517 C244.3054,119.757517 244.7374,119.069517 244.7374,118.315517 L244.7374,102.025517 C244.7374,101.274517 244.3104,100.589517 243.6364,100.258517 L177.9774,68.0015167 Z" fill="#000000"></path></g></svg>`,
  lighthouse: `<svg xmlns="http://www.w3.org/2000/svg" fill="#000000" width="800px" height="800px" viewBox="0 0 24 24" role="img"><title>Lighthouse icon</title><path d="M12 0l5.5 3.5v5H20v3h-2.25l2 12.5H4.25l2-12.5H4v-3h2.5V3.53zm2.94 13.25l-6.22 2.26L8 20.04l7.5-2.75zM12 3.56L9.5 5.17V8.5h5V5.15Z"/></svg>`,
  framermotion: `<svg xmlns="http://www.w3.org/2000/svg" width="800px" height="800px" viewBox="0 0 32 32" fill="none"><path fill-rule="evenodd" clip-rule="evenodd" d="M16 30C23.732 30 30 23.732 30 16C30 8.26801 23.732 2 16 2C8.26801 2 2 8.26801 2 16C2 23.732 8.26801 30 16 30Z" fill="white"/><path fill-rule="evenodd" clip-rule="evenodd" d="M9 20.3335H16V27.0002L9 20.3335Z" fill="#0055FF"/><path d="M16 13.6665H9V20.3332H23L16 13.6665Z" fill="#00AAFF"/><path d="M9 7L16 13.6667H23V7H9Z" fill="#88DDFF"/></svg>`,
  cheerio: `<svg xmlns="http://www.w3.org/2000/svg" role="img" viewBox="0 0 24 24"><title>Cheerio</title><path d="M16.1396 15.6223c.5937.4442 1.2036.9005 1.8095 1.3559-.4142.4767-.9279.8995-1.5834 1.3068-.4922.3049-1.0297.5478-1.6393.7412-.4883.1511-.9723.2552-1.4432.31-.4298.0538-.8798.0393-1.2209.0207-1.0909-.065-2.1521-.3797-3.1536-.9348-.8151-.4534-1.5369-1.0821-2.1457-1.8689-.5418-.6991-.9378-1.4468-1.1771-2.2231-.1847-.596-.2658-1.2074-.3207-1.7266-.0781-.7424-.0024-1.5307.2386-2.4816.2009-.7987.5396-1.5323 1.0083-2.1829.7754-1.0903 1.7401-1.9113 2.8675-2.4402.7683-.3608 1.5487-.5869 2.3216-.6722a6.046 6.046 0 0 1 .6885-.0377c.3624 0 .7611.0282 1.2272.0855a6.3308 6.3308 0 0 1 1.8739.5194c.9649.4381 1.8045 1.0561 2.4988 1.839-1.0573.8162-2.1255 1.62-3.1697 2.4034-.5109-.4584-1.1614-.7463-1.8772-.8238-.8941-.0967-1.7878.1553-2.4512.691-.7267.5849-1.1696 1.4197-1.247 2.3508-.0771.927.2192 1.8179.8339 2.5087.6372.7168 1.4774 1.1031 2.434 1.1172.8764.0045 1.6485-.2809 2.2975-.8534.4443.3332.8874.6646 1.3297.9956zM24 1.8v20.4c0 .9941-.8059 1.8-1.8 1.8H1.8C.8059 24 0 23.1941 0 22.2V1.8C0 .8059.8059 0 1.8 0h20.4c.9941 0 1.8.8059 1.8 1.8zm-4.5418 14.9626-.4192-.3159a835.8403 835.8403 0 0 0-2.2524-1.6891c-.5658-.4233-1.133-.8477-1.7023-1.2753l-.3982-.2991-.3303.3728c-.5032.568-1.0979.8442-1.8134.8442l-.0185-.0001c-.6504-.0096-1.2016-.2635-1.6385-.755-.4164-.4679-.617-1.0721-.5646-1.7014.0526-.6335.3538-1.2013.8485-1.5995.4423-.3573 1.0467-.5242 1.6572-.4582.6104.066 1.1474.3529 1.5122.8078l.3271.4078.4182-.3137c1.2997-.9748 2.6437-1.9828 3.9674-3.0117l.184-.1431.0221-.2321c.0323-.3382-.1604-.5447-.2428-.6329-.007-.0076-.0144-.015-.0201-.0219l-.009-.0111c-.8302-1.0012-1.8558-1.7835-3.0489-2.3253a7.4076 7.4076 0 0 0-2.191-.6081c-.5812-.0714-1.3528-.1413-2.165-.0487-.8893.0981-1.7844.3565-2.6601.7679C7.623 5.13 6.5165 6.0693 5.6338 7.3104c-.5468.7591-.943 1.6163-1.1773 2.547-.2731 1.0775-.3575 1.986-.2656 2.8594.0605.5715.1509 1.2482.363 1.9323.2775.9002.7334 1.7634 1.355 2.5654.6985.9027 1.5311 1.6266 2.4753 2.1519 1.1445.6343 2.3603.9939 3.6166 1.0689a11.33 11.33 0 0 0 .6128.0185c.2542 0 .5268-.0114.7987-.0454.5321-.0619 1.0816-.1798 1.6369-.3517.6994-.2219 1.3161-.5011 1.8857-.854.9521-.5914 1.6781-1.2496 2.2194-2.0121l.3039-.428z"/></svg>`,
  discord: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 127.14 96.36" fill="#5865F2"><path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,46,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,46,96.12,53,91.08,65.69,84.69,65.69Z"/></svg>`,
};

const iconMap: Record<string, string> = {
  React: icons.react,
  "React.js": icons.react,
  "Next.js": icons.nextjs,
  TypeScript: icons.typescript,
  JavaScript: icons.javascript,
  Tailwind: icons.tailwind,
  "Tailwind CSS": icons.tailwind,
  HTML5: icons.html5,
  CSS3: icons.css3,
  Firebase: icons.firebase,
  // Keep gradient references separate from the keyboard's inline Vite logo.
  Vite: icons.vite.replace(/paint([01])_linear/g, "work-vite-$1"),
  Python: icons.python,
  Puppeteer: icons.puppeteer,
  Lighthouse: icons.lighthouse,
  "Framer Motion": icons.framermotion,
  Cheerio: icons.cheerio,
  Discord: icons.discord,
};

type Project = {
  title: string;
  category: string;
  description: string;
  points: string[];
  tools: string[];
  image: string;
  link: string;
  source: string;
  year: string;
};

const projects: Project[] = [
  {
    title: "Atlas Coup",
    category: "Growth tracker platform",
    description:
      "A self-hosted productivity system - habits, tasks, goals, journal, and a Pomodoro timer all sharing one Firebase-backed dashboard. No subscriptions, just your data.",
    points: [
      "Five tools in one: habit tracker, task board, goal planner, daily journal, Pomodoro",
      "Unified analytics view with streaks, completions, and progress tracking",
      "Firebase Auth + Firestore for real-time sync across sessions",
    ],
    tools: ["React.js", "Firebase", "JavaScript", "Tailwind CSS", "Framer Motion", "Vite"],
    image: "/images/atlscoup.png",
    link: "https://atlscoup.web.app",
    source: "https://github.com/code2ahm/atlascoup",
    year: "2026 (Latest)",
  },
  {
    title: "CrawlScope",
    category: "Lightweight website auditing tool",
    description:
      "Free, instant website auditing tool - SEO, performance, accessibility and Core Web Vitals in under 30 seconds. No signup required.",
    points: [
      "50+ checks across SEO, performance, accessibility and technical health",
      "Real Lighthouse scores with Core Web Vitals (LCP, CLS, INP, TTFB)",
      "Export reports to Markdown, HTML, PDF and JSON",
    ],
    tools: ["Next.js", "TypeScript", "Lighthouse", "Puppeteer", "Cheerio", "Framer Motion", "Tailwind CSS"],
    image: "/images/crawlscope.png",
    link: "https://crawlscope.vercel.app",
    source: "https://github.com/code2ahm/crawlscope",
    year: "2026",
  },
  {
    title: "Endeavours App",
    category: "CMS-based application",
    description:
      "Digital platform for an educational initiative based in Kashmir, built for reach and low-bandwidth access.",
    points: [
      "Info hub for students and educators in remote areas",
      "Accessible design optimised for inconsistent connections",
      "Lightweight and fast on slow networks",
    ],
    tools: ["React.js", "Firebase", "JavaScript", "HTML5", "CSS3"],
    image: "/images/aseapp.png",
    link: "https://ase-kashmir.web.app",
    source: "https://github.com/code2ahm/aseapp",
    year: "2026",
  },
  {
    title: "Assister Bot",
    category: "Discord bot",
    description:
      "Discord bot built for automation, moderation, and server assistance without unnecessary bloat.",
    points: [
      "200+ commands and anti-nuke protection for server safety",
      "Fast responses with minimal resource usage",
      "Modular command structure for easy expansion",
    ],
    tools: ["Python", "Discord"],
    image: "/images/assisterbot.png",
    link: "https://assisterbot.xyz",
    source: "https://github.com/code2ahm/assister",
    year: "2025",
  },
  {
    title: "DcodeFuture",
    category: "Agency website",
    description:
      "Web platform for a local coding education initiative in Kashmir, built to be clean and beginner-friendly.",
    points: [
      "Platform for a local Kashmir coding school with course listings",
      "Works well on slow or limited connections",
      "Clean beginner-friendly UI with fast loading",
    ],
    tools: ["React", "Vite", "HTML5", "CSS3", "JavaScript"],
    image: "/images/dcodie.png",
    link: "https://dcodefuture.com",
    source: "https://github.com/code2ahm/dcodeweb",
    year: "2023",
  },
];

const number = (index: number) => String(index + 1).padStart(2, "0");

function ProjectLinks({ project }: { project: Project }) {
  return (
    <>
      <a href={project.link} target="_blank" rel="noopener noreferrer" data-cursor="disable">
        Live site <MdArrowOutward aria-hidden="true" />
      </a>
      <a href={project.source} target="_blank" rel="noopener noreferrer" data-cursor="disable">
        <FaGithub aria-hidden="true" /> GitHub
      </a>
    </>
  );
}

const Work = () => {
  const [index, setIndex] = useState(0);
  const project = projects[index];
  const display = useRef<HTMLDivElement>(null);
  const monitor = useRef<WorkMonitor | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const hoverTimer = useRef<number>();
  const swipe = useRef<{ x: number; y: number; id: number } | null>(null);

  useEffect(() => {
    const element = display.current!;
    let disposed = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      import("./utils/workMonitor").then(({ createMonitor }) => {
        if (!disposed) monitor.current = createMonitor(element);
      }).catch((error) => console.warn("Using the static project preview", error));
    }, { rootMargin: "500px 0px" });
    observer.observe(element);
    return () => {
      window.clearTimeout(hoverTimer.current);
      disposed = true;
      observer.disconnect();
      monitor.current?.dispose();
      monitor.current = null;
    };
  }, []);

  useEffect(() => {
    monitor.current?.select(index);
  }, [index]);

  function step(direction: number) {
    setIndex((value) => (value + direction + projects.length) % projects.length);
  }

  function startSwipe(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    swipe.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function endSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = swipe.current;
    if (!start || event.pointerId !== start.id) return;
    swipe.current = null;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > Math.max(36, Math.abs(dy) * 1.5)) step(dx < 0 ? 1 : -1);
  }

  function openProject(next: number) {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = undefined;
    setIndex(next);
    dialog.current?.showModal();
    dialog.current?.scrollTo(0, 0);
  }

  return (
    <section className="work-section" id="work" aria-labelledby="work-title">
      <div className="work-container section-container">
        <div className="work-header">
          <h2 id="work-title">My <span>Work</span></h2>
          <a href="/projects" className="work-all-projects" data-cursor="disable">
            View all projects <MdArrowOutward aria-hidden="true" />
          </a>
        </div>

        <div className="work-showcase">
          <div className="work-list">
            {projects.map((item, i) => (
              <button type="button" key={item.title} className="work-item"
                aria-current={index === i} aria-haspopup="dialog" data-cursor="disable"
                onPointerMove={(e) => {
                  if (e.pointerType !== "mouse" || dialog.current?.open || index === i || hoverTimer.current) return;
                  hoverTimer.current = window.setTimeout(() => {
                    hoverTimer.current = undefined;
                    setIndex(i);
                  }, 55);
                }}
                onPointerLeave={() => {
                  window.clearTimeout(hoverTimer.current);
                  hoverTimer.current = undefined;
                }}
                onFocus={() => setIndex(i)}
                onClick={() => openProject(i)}>
                <span className="work-index">{number(i)}</span>
                <span>
                  <strong>{item.title}</strong>
                  <span className="work-category">{item.category}</span>
                </span>
                <MdAdd aria-hidden="true" />
              </button>
            ))}
          </div>

          <div className="work-viewer">
            <div className="work-monitor" ref={display} data-cursor="disable"
              onPointerDown={startSwipe} onPointerUp={endSwipe}
              onPointerCancel={() => { swipe.current = null; }}>
              <div className="work-screen">
                {projects.map((item, i) => (
                  <img key={item.image} src={item.image} draggable={false}
                    loading="lazy" decoding="async" alt={`${item.title} preview`}
                    aria-hidden={index !== i} />
                ))}
              </div>
              <canvas aria-hidden="true" />
            </div>
            <div className="work-selector">
              <button type="button" aria-label="Previous project" onClick={() => step(-1)} data-cursor="disable">
                <MdArrowBack />
              </button>
              <div aria-live="polite" aria-atomic="true">
                <span className="work-index">{number(index)} / {projects.length.toString().padStart(2, "0")}</span>
                <strong>{project.title}</strong>
                <span className="work-category">{project.category}</span>
              </div>
              <button type="button" aria-label="Next project" onClick={() => step(1)} data-cursor="disable">
                <MdArrowForward />
              </button>
            </div>
            <div className="work-links">
              <button type="button" aria-haspopup="dialog" onClick={() => openProject(index)} data-cursor="disable">
                Details <MdAdd aria-hidden="true" />
              </button>
              <ProjectLinks project={project} />
            </div>
          </div>
        </div>
      </div>

      <dialog className="work-dialog" ref={dialog} aria-labelledby="work-project-title"
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <article>
          <button type="button" className="work-close" aria-label="Close project details"
            onClick={() => dialog.current?.close()} data-cursor="disable"><MdClose /></button>
          <div className="work-cover">
            <div className="work-meta">Project {number(index)} <span>{project.year}</span></div>
            <img src={project.image} alt={project.title + " preview"} loading="lazy" />
          </div>
          <div className="work-story">
            <span className="work-kind">{project.category}</span>
            <h3 id="work-project-title">{project.title}</h3>
            <p>{project.description}</p>
            <ul>{project.points.map((point) => <li key={point}>{point}</li>)}</ul>
            <div className="work-links"><ProjectLinks project={project} /></div>
          </div>
          <div className="work-tools">
            <h4>Built with</h4>
            {project.tools.map((tool) => (
              <span key={tool}>
                {iconMap[tool] && <i aria-hidden="true" dangerouslySetInnerHTML={{ __html: iconMap[tool] }} />}
                {tool}
              </span>
            ))}
          </div>
        </article>
      </dialog>
    </section>
  );
};

export default Work;
