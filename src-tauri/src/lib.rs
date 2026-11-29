mod server;

extern crate device_query;
use device_query::{DeviceQuery, DeviceState, MouseState, DeviceEvents, DeviceEventsHandler};
use tauri::{AppHandle, Emitter, Manager, Url};
use tauri::{WebviewUrl};

// use local_ip_address::local_ip;
use std::thread;
use std::time::Duration;




// use enigo::{ Enigo, Settings, Mouse };

// use tauri::{Emitter, Listener, Manager};
// use std::time::Duration;
// use std::thread;

// #[tauri::command]
// fn subscribe_to_mouse_events(app_handle: tauri::AppHandle) {
//     let event_handler = DeviceEventsHandler::new(Duration::from_millis(10))
//         .expect("Could not initialize event loop");

//     // Register callbacks for various events
//     // The callbacks will be automatically deregistered when they go out of scope
//     let _mouse_move_guard = event_handler.on_mouse_move(|position: &MousePosition| {
//         println!("Mouse moved to position: {:?}", position);
//     });

//     let _guard = event_handler.on_key_down(|key| {
//         println!("Down: {:#?}", key);
//     });

//     let _guard = event_handler.on_key_up(|key| {
//         println!("Up: {:#?}", key);
//     });

//     loop {
//         thread::sleep(Duration::from_secs(1000));
//     }
// }

#[tauri::command]
fn poll_mouse() -> ((i32, i32), bool) {
    let device_state = DeviceState::new();
    // let mut prev_mouse = MouseState::default();

    let mouse: MouseState = device_state.get_mouse();

    let outdat: ((i32, i32), bool) = (mouse.coords, mouse.button_pressed[1]);
    return outdat.into();
}

#[tauri::command]
fn set_window_rect(webview_window: tauri::WebviewWindow) {
    // let local_ip = local_ip().expect("Could not find the local IP Address");
    // let host = local_ip.to_string();
    println!("{}", webview_window.label());
}

#[tauri::command]
fn get_local_ip_path() -> (String, u16) {
    // let local_ip = local_ip().expect("Could not find the local IP Address");
    // let host = local_ip.to_string();
    let host = "0.0.0.0".to_string();
    let port: u16 = 1420;
    return (host, port).into();
}

// #[tauri::command]
// fn mouse_pos() -> (i32, i32) {
//     // let enigo = Mouse::new().unwrap();
//     let enigo = Enigo::new(&Settings::default()).unwrap();

//     // let cursor_location = enigo.location().unwrap();
//     // cursor_location.into()
//     let cursor_location = enigo.location().unwrap();
//     cursor_location.into()
// }







#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    // let host: &str = "192.168.68.13";
    // let host: &str = "127.0.0.1";
    // let host: &str = "localhost";

    // let local_ip = local_ip().expect("Could not find the local IP Address");
    // let host = local_ip.to_string();

    // let local_ip_string = local_ip.to_string();
    // let local_ip_string = if let Ok(local_ip) = local_ip { local_ip.to_string() } else { "localhost" };
    // let host: &str = if let Ok(local_ip) = local_ip { local_ip.to_string().as_str() } else { "localhost" };
    // let host = local_ip_string.as_str();


    // let local_ip_string = match local_ip() {
    //     Ok(ip) => ip.to_string(),
    //     Err(err) => "localhost".to_string(),
    // };
    // let host = local_ip_string.as_str().clone();


    // let port: u16 = 1423;



    // let path = get_local_ip_path();
    let path = ("localhost", 1420);
    let host = path.0;
    let port = path.1;
    println!("{}:{}", host, port);

    

    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        // .plugin(
        //     tauri_plugin_localhost::Builder::new(port)
        //         .host(host)
        //         .build(),
        // )
        .setup(move |app| {

            // let handle = app.handle().clone();

            // let handles: [AppHandle; 3] =
            let handles = (
                app.handle().clone(),
                app.handle().clone(),
                app.handle().clone()
            );
            // let handles = [app.handle().clone(); 3];
            // let handles: [AppHandle; 3] = core::array::from_fn(|i| app.handle().clone());

            // let boxed_handle = Box::new(handle);


            let device_events = DeviceEventsHandler::new(Duration::from_millis(10)).unwrap();

            thread::spawn(move || {
                // server::init(*boxed_handle).unwrap();
                
                // let _guard_mouse_move = device_events.on_mouse_move(move |position| {
                //     let _ = handle.emit("mouse_move", position);
                // });

                // let _guard_mouse_move = device_events
                //     .on_mouse_move(move |position| handles.0.emit("mouse_move", position).unwrap());

                // let _guard_mouse_down = device_events
                //     .on_mouse_down(move |mouse_down| handles.1.emit("mouse_move", mouse_down).unwrap());

                // let _guard_mouse_down = device_events
                //     .on_mouse_up(move |mouse_up| handles.2.emit("mouse_move", mouse_up).unwrap());


                let _guard = (
                    device_events.on_mouse_move(move |position| handles.0.emit("mouse_move", position).unwrap()),
                    device_events.on_mouse_down(move |mouse_down| handles.1.emit("mouse_down", mouse_down).unwrap()),
                    device_events.on_mouse_up(move |mouse_up| handles.2.emit("mouse_up", mouse_up).unwrap()),
                );
                // handles
                //     .iter()
                //     .for_each(|(i)| println!("{i}"));

                // let _guardMouseReleased = device_events.on_mouse_move(move |position| {
                //     let _ = handle.emit("mouse_move", position);
                // });

                loop {}

                // loop {
                //     println!("Executed on other thread");
                // }
            });



            // Ok(());

            
            //     // In `tauri dev` mode you usually use your dev server.
            //     // #[cfg(dev)]
            //     // let url = WebviewUrl::App(std::path::PathBuf::from("/"));

            //     // #[cfg(not(dev))]
            //     // let url = {
            //     //     let url: Url = format!("http://{}:{}", host, port).parse().unwrap();

            //     //     app.add_capability(
            //     //         CapabilityBuilder::new(host)
            //     //             // .permission()
            //     //             .remote(url.to_string())
            //     //             .window("main"),
            //     //     )?;

            //     //     WebviewUrl::External(url)
            //     // };

            //     // #[cfg(not(dev))]
            //     app.add_capability(
            //         CapabilityBuilder::new(host)
            //             // .permission()
            //             .remote(url.to_string())
            //             .window("main"),
            //     )?;

            // let url: WebviewUrl = WebviewUrl::External(host.parse().unwrap());
            // WebviewWindowBuilder::new(app, "main".to_string(), url)
            //     .title("Localhost Example")
            //     .build()?;

            //"http://192.168.68.13:*"
            //"http://" + &host.clone() + ":" + port.to_string()

            // #[cfg(not(dev))]
            // let url = {
            //     let url: Url = format!("http://{}:{}", &host, port.to_string()).parse().unwrap();
            //     let _ = app.add_capability(include_str!("../capabilities/default.json").replace("http://192.168.0.0:*", url.as_str() ));

            //     // WebviewUrl::External(url)
            // };

            // let url = {
            //     let url: Url = format!("http://{}:{}", &host, port.to_string()).parse().unwrap();

            //     app.add_capability(
            //         // CapabilityBuilder::new(&host)
            //         //     // .permission()
            //         //     .remote(url.to_string())
            //         //     .window("main"),
            //         CapabilityBuilder::from( CapabilityBuilder:: )
            //     )?;

            //     WebviewUrl::External(url)
            // };

            // #[cfg(not(dev))]
            let url: Url = format!("http://{}:{}", &host, port.to_string()).parse().unwrap();
            let _ = app
                .add_capability(include_str!("../capabilities/default.json").replace("http://192.168.0.0:*", url.as_str() )); 

            WebviewUrl::External(url);
            // app.add

            // app.dialog()
            //     .message(format!("http://{}:{}", &host, port.to_string()).to_string())
            //     .kind(MessageDialogKind::Info)
            //     .title("Information")
            //     .blocking_show();

            Ok(())
        })
        .plugin(tauri_plugin_opener::init())
        // .invoke_handler(tauri::generate_handler![mouse_pos])
        .invoke_handler(tauri::generate_handler![poll_mouse, set_window_rect, get_local_ip_path])
        // .invoke_handler(tauri::generate_handler![get_local_ip])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");

    // loop {
    //     thread::sleep(Duration::from_secs(1000));
    // }
}
