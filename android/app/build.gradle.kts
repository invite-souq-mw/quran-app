import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val ksFile = rootProject.file("keystore.properties")
val ks = Properties().apply { if (ksFile.exists()) ksFile.inputStream().use { load(it) } }

android {
    namespace = "com.quran.adhkar"
    compileSdk = 34

    defaultConfig {
        applicationId = "io.github.invite_suq_mw.twa"
        minSdk = 21
        targetSdk = 34
        versionCode = (providers.gradleProperty("appVersionCode").orNull ?: "2").toInt()
        versionName = providers.gradleProperty("appVersionName").orNull ?: "2.0.0"
    }

    signingConfigs {
        create("release") {
            enableV1Signing = true
            enableV2Signing = true
            enableV3Signing = true
            if (ksFile.exists()) {
                storeFile = rootProject.file(ks.getProperty("storeFile"))
                storePassword = ks.getProperty("storePassword")
                keyAlias = ks.getProperty("keyAlias")
                keyPassword = ks.getProperty("keyPassword")
            }
        }
    }

    buildTypes {
        getByName("release") {
            isMinifyEnabled = false
            signingConfig = if (ksFile.exists()) signingConfigs.getByName("release") else null
        }
        getByName("debug") {
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
    buildFeatures { buildConfig = true }
    lint { abortOnError = false }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.webkit:webkit:1.11.0")
}

val syncAssets = tasks.register<Copy>("syncAssets") {
    val dest = layout.projectDirectory.dir("src/main/assets")
    doFirst { project.delete(dest) }
    from(rootProject.file("..")) {
        include("index.html", "manifest.webmanifest", "css/**", "js/**", "data/**", "fonts/**", "icons/**", "audio/**")
    }
    into(dest)
}
tasks.named("preBuild") { dependsOn(syncAssets) }
