-- Tabla para registrar proyectos de infraestructura innovadora
CREATE TABLE infraestructuras (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre_proyecto TEXT NOT NULL,
    tipo_tecnologia TEXT, -- Ej: Energía solar, Fibra óptica
    ubicacion TEXT,
    presupuesto REAL,
    estado_progreso INTEGER CHECK (estado_progreso <= 100)
);

-- Tabla para los reportes de administración
CREATE TABLE reportes (
    id_reporte INTEGER PRIMARY KEY AUTOINCREMENT,
    id_proyecto INTEGER,
    fecha_reporte DATE,
    descripcion_logro TEXT,
    FOREIGN KEY (id_proyecto) REFERENCES infraestructuras(id)
);

