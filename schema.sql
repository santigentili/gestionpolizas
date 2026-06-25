-- Run this in Supabase SQL Editor (Dashboard -> SQL Editor -> New query)

CREATE TABLE IF NOT EXISTS personas (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  apellido VARCHAR(100) NOT NULL,
  dni VARCHAR(20) UNIQUE,
  telefono VARCHAR(30),
  email VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS polizas (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  persona_id UUID REFERENCES personas(id) ON DELETE CASCADE NOT NULL,
  numero_poliza VARCHAR(50),
  descripcion VARCHAR(200),
  fecha_vencimiento DATE,
  archivo_url TEXT,
  archivo_nombre TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE personas ENABLE ROW LEVEL SECURITY;
ALTER TABLE polizas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "auth_all_personas" ON personas
  FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

CREATE POLICY "auth_all_polizas" ON polizas
  FOR ALL TO authenticated
  USING (true) WITH CHECK (true);
