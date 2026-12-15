// Các file trong ../js được viết theo kiểu biến toàn cục (THREE, firebase), nên gán chúng trước khi nạp các file đó.
import * as T from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/firestore';
import 'firebase/compat/app-check';
window.THREE = Object.assign({}, T, { OrbitControls });
window.firebase = firebase;
