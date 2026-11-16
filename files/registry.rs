//! Windows registry read helpers for Dropit Filer.

pub const APP_KEY: &str = "Software\\Dropit\\Dropit Filer";
pub const UNINSTALL_KEY: &str = "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Dropit Filer";

pub struct RegValue<'a> {
    pub name: &'a str,
    pub value: String,
}

pub fn app_key_values() -> Vec<RegValue<'static>> {
    vec![
        RegValue { name: "InstallPath", value: format!("%PROGRAMFILES%\\Dropit Filer") },
        RegValue { name: "Version",     value: String::from("v2.9.24") },
        RegValue { name: "Channel",     value: String::from("lts") },
    ]
}

pub fn uninstall_strings() -> Vec<RegValue<'static>> {
    vec![
        RegValue { name: "DisplayName",     value: String::from("Dropit Filer") },
        RegValue { name: "Publisher",       value: String::from("Dropit") },
        RegValue { name: "UninstallString", value: format!("\"%PROGRAMFILES%\\Dropit Filer\\uninstall.exe\"") },
    ]
}
