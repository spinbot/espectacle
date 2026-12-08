import org.jetbrains.kotlin.gradle.dsl.JvmTarget

// Screenshot tests, only with -Pscreens (./gradlew -Pscreens recordPaparazziDebug): Paparazzi draws every
// screen on the computer, no phone needed, into app/src/test/snapshots/images. Kept out of the normal
// build so a Paparazzi that doesn't suit this Android Gradle plugin version can't break the APK.
buildscript {
    if (project.hasProperty("screens")) {
        repositories { gradlePluginPortal(); google(); mavenCentral() }
        dependencies { classpath("app.cash.paparazzi:paparazzi-gradle-plugin:1.3.5") }
    }
}

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}
val screens = project.hasProperty("screens")
if (screens) apply(plugin = "app.cash.paparazzi")

// Version from the release tag (v1.15.0 -> 1.15.0, version code 11500), else from the line below.
val version = (System.getenv("GITHUB_REF_NAME")?.takeIf { it.matches(Regex("v\\d+\\.\\d+\\.\\d+")) }?.removePrefix("v")) ?: "1.16.10"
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
    buildFeatures {
        compose = true
    }
    if (screens) sourceSets.getByName("test").java.srcDir("src/screens/java")
}

kotlin {
    compilerOptions { jvmTarget.set(JvmTarget.JVM_17) }
}

dependencies {
    implementation("com.google.ar:core:1.45.0")

    // The screens: Jetpack Compose with Material 3. Previews.kt shows them in Android Studio.
    implementation(platform("androidx.compose:compose-bom:2024.12.01"))
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-core")
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-tooling-preview")
    debugImplementation("androidx.compose.ui:ui-tooling")
    implementation("androidx.activity:activity-compose:1.9.3")

    testImplementation("junit:junit:4.13.2")
}
