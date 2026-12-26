# Sync original -> C:\rn and build Android
$env:JAVA_HOME = "C:\Program Files\Microsoft\jdk-17.0.21.103-hotspot"
$env:ANDROID_HOME = "C:\Users\hervi\AppData\Local\Android\Sdk"
$env:Path += ";$env:JAVA_HOME\bin;$env:ANDROID_HOME\platform-tools;$env:ANDROID_HOME\emulator;$env:ANDROID_HOME\cmdline-tools\latest\bin"

robocopy "C:\Users\hervi\Desktop\react-natif\react-natif" "C:\rn" /E /XD node_modules .git android ios .expo build dist /MIR /R:1 /W:1
cd C:\rn
npx expo run:android