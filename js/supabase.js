const SUPABASE_URL = "https://dbymhkohgzyuyxwvfabu.supabase.co";


const SUPABASE_KEY = "sb_publishable_qr4ZrMB9MmEizkOedJ9Gbg_1dYRItC3";


const cliente = supabase.createClient(
     SUPABASE_URL,
     SUPABASE_KEY
);

console.log("Conexion con Supabase preparada")

async function probarConexion() {
    const { data, error } = await cliente
        .from("reyli_isidoro_huerta")
        .select("*");

    if (error) {
        console.log("Error de conexión:", error.message);
    } else {
        console.log("Conexión con la tabla correcta:", data);
    }
}

probarConexion();