mod server;

extern crate device_query;
use device_query::{DeviceEvents, DeviceEventsHandler};
use serde::Deserialize;
use tauri::{Emitter, Listener, Manager, PhysicalPosition, PhysicalSize, WebviewUrl, Url};
use std::{time::Duration, thread};

#[derive(Deserialize)]
struct SetRectEvent {
    label: String,
    rect: [f32; 4]
}


#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {

    // let path = get_local_ip_path();
    let path = ("localhost", 1420);
    let host = path.0;
    let port = path.1;
    println!("{}:{}", host, port);


    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .setup(move |app| {

            let handles = (
                app.handle().clone(),
                app.handle().clone(),
                app.handle().clone()
            );

            let device_events = DeviceEventsHandler::new(Duration::from_millis(10)).unwrap();

            thread::spawn(move || {
                
                let _guard = (
                    device_events.on_mouse_move(move |position| handles.0.emit("mouse_move", position).unwrap()),
                    device_events.on_mouse_down(move |mouse_down| handles.1.emit("mouse_down", mouse_down).unwrap()),
                    device_events.on_mouse_up(move |mouse_up| handles.2.emit("mouse_up", mouse_up).unwrap()),
                );

                loop {}
            });


            let app_handle = app.handle();
            let app_clone = app_handle.clone();

            app_handle.listen("set_window_rect", move |event| {
                let payload = serde_json::from_str::<SetRectEvent>(&event.payload()).expect("Cannot Parse");

                if let Some(webview) = app_clone.get_webview_window(&payload.label) {
                    let _ = webview.set_position(PhysicalPosition::new(payload.rect[0], payload.rect[1]));
                    let _ = webview.set_size(PhysicalSize::new(payload.rect[2], payload.rect[3]));
                }

            });

            // #[cfg(not(dev))]
            let url: Url = format!("http://{}:{}", &host, port.to_string()).parse().unwrap();
            let _ = app
                .add_capability(include_str!("../capabilities/default.json").replace("http://192.168.0.0:*", url.as_str() )); 

            WebviewUrl::External(url);

            Ok(())
        })
        .plugin(tauri_plugin_opener::init())
        // .invoke_handler(tauri::generate_handler![get_local_ip_path])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
