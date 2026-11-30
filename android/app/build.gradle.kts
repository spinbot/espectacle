plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// Version from the release tag (v1.15.0 -> 1.15.1, version code 11500), else from the line below.
val version = (System.getenv("GITHUB_REF_NAME")?.takeIf { it.matches(Regex("v\\d+\\.\\d+\\.\\d+")) }?.removePrefix("v")) ?: "1.15.1"
val code = version.split(".").map { it.toInt() }.let { (a, b, c) -> a * 10000 + b * 100 + c }

android {
    namespace = "io.github.spinbot.espectacle"
    compileSdk = 35

    defaultConfig {
        applicationId = "io.github.spinbot.espectacle"
        minSdk = 24
        targetSdk = 35
        versionCode = code
        versionName = version
    }

    // Release builds are signed with your own key when these are set (see android/README.md),
    // otherwise with the debug key so the APK still installs.
    val keystore = System.getenv("ANDROID_KEYSTORE_FILE")
    signingConfigs {
        if (keystore != null) create("release") {
            storeFile = file(keystore)
            storePassword = System.getenv("ANDROID_KEYSTORE_PASSWORD")
            keyAlias = System.getenv("ANDROID_KEY_ALIAS")
            keyPassword = System.getenv("ANDROID_KEY_PASSWORD")
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.findByName("release") ?: signingConfigs.getByName("debug")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("com.google.ar:core:1.45.0")
}
