plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}
android {
    namespace = "com.prajyot.mess"
    compileSdk = 35
    defaultConfig {
        applicationId = "com.prajyot.mess"
        minSdk = 24
        targetSdk = 34
        versionCode = 1
        versionName = "1.0"
    }
    flavorDimensions += "role"
    productFlavors {
        create("owner") { dimension = "role"; resValue("string", "app_name", "हॉटेल प्रज्योत मालक"); resValue("string", "start", "index.html") }
        create("member") { dimension = "role"; applicationIdSuffix = ".member"; resValue("string", "app_name", "हॉटेल प्रज्योत मेंबर"); resValue("string", "start", "member.html") }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
}
dependencies { implementation("androidx.core:core-ktx:1.15.0") }
