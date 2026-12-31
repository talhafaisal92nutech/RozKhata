// RozKhata — Roz ka hisaab, saaf nazar.
// © 2026 Muhammad Talha. All rights reserved. Signature: RK-MT-2026-001.
pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "RozKhata"
include(":app")
