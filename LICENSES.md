# SignSteps asset register

Maya and Avi use the original procedural renderer and hand data in this project. No third-party character mesh, likeness, animation clip, SMPL-X body or screenshot artwork is included. En3D was evaluated from its Apache-2.0 model card, but a specific exported character with verified facial controls and fingers was not available. SignAvatars is a research dataset and benchmark. No redistribution rights for its body assets are assumed.

- https://huggingface.co/dylanebert/En3D-human-animation
- https://signavatars.github.io/

## ASLNow model

Copyright (c) sid220 and ASLNow contributors. MIT as specified by the model author at https://huggingface.co/sid220/asl-now-fingerspelling . The original asl-now-weights.h5 (60,448 bytes) was converted to vendor/model/asl-now-fingerspelling.onnx using the published Flatten, Dense/ReLU and Dense architecture. The exported graph adds Softmax and batches frames. No temporal training was performed. The output classes are A through Z.

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Runtime dependencies

- Microsoft ONNX Runtime Web 1.17.3, MIT. The source package includes the WASM CPU runtime and notices in vendor/ort. The hosted copy can use the same pinned runtime from jsDelivr. See https://github.com/microsoft/onnxruntime/tree/v1.17.3 .
- Google MediaPipe Tasks Vision 0.10.14, Hand Landmarker and BlazeFace are fetched in the browser when camera tracking starts. See https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker/web_js and https://ai.google.dev/edge/mediapipe/solutions/vision/face_detector/web_js .
- Nunito from Google Fonts, SIL Open Font License. System fonts work when that request is unavailable.
- The Pollen Robotics hand tracker was consulted for context. No code or assets from that Space are included.
