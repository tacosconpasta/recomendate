-- Base de datos simplificada para la aplicación de películas
-- PostgreSQL / Supabase
-- Solo contiene tablas, relaciones y restricciones básicas.
-- Los contenidos (películas y series) no se almacenan localmente:
-- se referencian por su id en The Movie Database (TMDB) junto con el
-- tipo, ya que TMDB usa espacios de ids separados para película y serie.

CREATE TABLE usuarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    supabase_user_id UUID NOT NULL UNIQUE,
    nombre VARCHAR(25) NOT NULL,
    apellido VARCHAR(25) NOT NULL,
    nombre_usuario VARCHAR(30) NOT NULL UNIQUE,
    email VARCHAR(254) NOT NULL UNIQUE,
    biografia VARCHAR(250),
    foto_perfil_url TEXT,
    rol VARCHAR(15) NOT NULL DEFAULT 'usuario'
        CHECK (rol IN ('usuario', 'admin')),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    email_verificado BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    --Nullable
    ultimo_login_at TIMESTAMPTZ,

    --El último login no puede ser antes de cuando se creo la cuenta, si no hay problemas, nunca se hace esta comparación (IS NULL)
    CONSTRAINT ck_usuario_ultimo_login
        CHECK (ultimo_login_at IS NULL OR ultimo_login_at >= created_at)
);

-- Relación direccional: seguidor_id sigue a seguido_id.
-- Todas las cuentas son públicas; seguir es inmediato y no requiere solicitud.
CREATE TABLE seguidores (
    seguidor_id UUID NOT NULL,
    seguido_id UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (seguidor_id, seguido_id),

    -- Si se elimina la cuenta del seguidor, también se elimina esta relación.
    CONSTRAINT fk_seguimiento_seguidor
        FOREIGN KEY (seguidor_id)
        REFERENCES usuarios(id)
        ON DELETE CASCADE,

    -- Si se elimina la cuenta seguida, también se elimina esta relación.
    CONSTRAINT fk_seguimiento_seguido
        FOREIGN KEY (seguido_id)
        REFERENCES usuarios(id)
        ON DELETE CASCADE,

    -- Un usuario no puede seguirse a sí mismo.
    CONSTRAINT ck_seguimiento_usuarios_distintos
        CHECK (seguidor_id <> seguido_id)
);

CREATE TABLE recomendaciones (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    tmdb_id BIGINT NOT NULL,
    tipo VARCHAR(10) NOT NULL
        CHECK (tipo IN ('pelicula', 'serie')),
    comentario VARCHAR(500) NOT NULL,
    visibilidad VARCHAR(25) NOT NULL DEFAULT 'seguidores'
        CHECK (visibilidad IN ('solo_destinatarios', 'seguidores')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ,

    --FKs
    autor_id UUID NOT NULL,

    --Si el autor desaparece, también la recomendación.
    CONSTRAINT fk_recomendacion_autor
        FOREIGN KEY (autor_id)
        REFERENCES usuarios(id)
        ON DELETE CASCADE,

    --El id de TheMovieDatabase no puede ser menor a 0
    CONSTRAINT ck_recomendacion_tmdb
        CHECK (tmdb_id > 0),

    --El comentario no puede tener más de 500 caracteres, ni menos de 100. FORZARLOS A COMENTAR
    CONSTRAINT ck_recomendacion_comentario
        CHECK (char_length(trim(comentario)) BETWEEN 10 AND 500)
);

--Relación de N recomendaciones => M Destinatarios (a quienes se les recomendó la película)
CREATE TABLE recomendaciones_destinatarios (
    recomendacion_id BIGINT NOT NULL,
    usuario_id UUID NOT NULL,
    visto_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (recomendacion_id, usuario_id),

    --Si la recomendación es eliminada, eliminar esta relación informativa.
    CONSTRAINT fk_destinatario_recomendacion
        FOREIGN KEY (recomendacion_id)
        REFERENCES recomendaciones(id)
        ON DELETE CASCADE,

    --Si el usuario es eliminado, eliminar esta relación informativa
    CONSTRAINT fk_destinatario_usuario
        FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id)
        ON DELETE CASCADE
);


CREATE TABLE intereses_recomendaciones (
    recomendacion_id BIGINT NOT NULL,
    usuario_id UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (recomendacion_id, usuario_id),

    CONSTRAINT fk_interes_recomendacion
        FOREIGN KEY (recomendacion_id)
        REFERENCES recomendaciones(id)
        ON DELETE CASCADE,

    --Si el usuario se elimina
    CONSTRAINT fk_interes_usuario
        FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id)
        ON DELETE CASCADE
);

--Comentarios de una recomendacion
CREATE TABLE comentarios (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    contenido VARCHAR(500) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ,

    --FKs (1 recomendación, 1 autor)
    recomendacion_id BIGINT NOT NULL,
    autor_id UUID NOT NULL,

    CONSTRAINT fk_comentario_recomendacion
        FOREIGN KEY (recomendacion_id)
        REFERENCES recomendaciones(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_comentario_autor
        FOREIGN KEY (autor_id)
        REFERENCES usuarios(id)
        ON DELETE CASCADE,

    --El contenido de un comentario debe ser entre 1 y 500 letras
    CONSTRAINT ck_comentario_contenido
        CHECK (char_length(trim(contenido)) BETWEEN 1 AND 500)
);

--Listas de películas de un usuario (Separadas de Recomendación)
CREATE TABLE listas_usuarios (
    usuario_id UUID NOT NULL,
    tmdb_id BIGINT NOT NULL,
    tipo VARCHAR(10) NOT NULL
        CHECK (tipo IN ('pelicula', 'serie')),
    estado VARCHAR(10) NOT NULL DEFAULT 'pendiente'
        CHECK (estado IN ('pendiente', 'vista')),

    --Cuál era la recomendación originalmente
    recomendacion_origen_id BIGINT,
    agregado_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    visto_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (usuario_id, tmdb_id, tipo),

    CONSTRAINT fk_lista_usuario
        FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id)
        ON DELETE CASCADE,

    --Si la recomendación original fue eliminada, se settea como NULL, y se mantiene la película en lista.
    CONSTRAINT fk_lista_recomendacion
        FOREIGN KEY (recomendacion_origen_id)
        REFERENCES recomendaciones(id)
        ON DELETE SET NULL,

    --TheMovieDatabase no tiene películas con menor id de 0
    CONSTRAINT ck_lista_tmdb
        CHECK (tmdb_id > 0),

    --El estado y la fecha de visto deben ser coherentes entre sí:
    --'pendiente' implica que aún no hay fecha de visto (visto_at NULL),
    --'vista' exige tenerla. Toda actualización debe cambiar ambos campos juntos.
    CONSTRAINT ck_lista_estado_fecha
        CHECK (
            (estado = 'pendiente' AND visto_at IS NULL)
            OR
            (estado = 'vista' AND visto_at IS NOT NULL)
        )
);

--Tabla de notificaciones (Bandeja de entrada, de un usuario)
CREATE TABLE notificaciones (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    usuario_id UUID NOT NULL,
    actor_id UUID,
    tipo VARCHAR(30) NOT NULL
        CHECK (
            tipo IN (
                'nuevo_seguidor',
                'recomendacion_recibida',
                'comentario_nuevo',
                'interes_nuevo'
            )
        ),
    recomendacion_id BIGINT,
    comentario_id BIGINT,
    mensaje VARCHAR(250) NOT NULL,
    leida_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_notificacion_usuario
        FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_notificacion_actor
        FOREIGN KEY (actor_id)
        REFERENCES usuarios(id)
        ON DELETE SET NULL,

    CONSTRAINT fk_notificacion_recomendacion
        FOREIGN KEY (recomendacion_id)
        REFERENCES recomendaciones(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_notificacion_comentario
        FOREIGN KEY (comentario_id)
        REFERENCES comentarios(id)
        ON DELETE CASCADE
);
