/* Arrays are in canonical causal order. Do not shuffle this source file. */
const flowsMore = [
  {
    title:["Restaurar una copia sin tocar producción","Restore a backup without touching production"],
    steps:[["Elegí un respaldo y registrá su fecha y su suma de verificación.","Choose a backup and record its timestamp and checksum."],["Verificá que el archivo coincide con la suma registrada.","Verify the file against the recorded checksum."],["Restaurá esa copia verificada en una base aislada.","Restore the verified copy into an isolated database."],["Consultá la base restaurada para comprobar registros esperados.","Query the restored database to check the expected records."],["Documentá si pasó la prueba y cuánto tardó.","Record whether the test passed and how long it took."]],
    reasons:[["La verificación debe usar el identificador del respaldo seleccionado, no el de otro archivo.","Verification must use the checksum for the selected backup, not for another file."],["Que la restauración termine no demuestra que los datos esperados estén ahí.","A successful restore does not prove that the expected data is present."]]
  },
  {
    title:["Evitar que un reintento duplique un pedido","Keep a retry from duplicating an order"],
    steps:[["Generá una clave única para el intento lógico de compra.","Generate a unique key for the logical purchase attempt."],["Enviá el pedido con esa clave.","Send the order with that key."],["Guardá el pedido y su clave en una misma transacción.","Save the order and its key in one transaction."],["Tras perderse la respuesta, reenviá el pedido con la misma clave.","After the response is lost, resend the order with the same key."],["Devolvé el pedido ya guardado sin crear otro.","Return the existing order without creating another."]],
    reasons:[["La clave identifica el pedido lógico, no cada envío por separado.","The key identifies the logical order, not each individual transmission."],["La escritura atómica evita que quede un pedido sin su clave registrada.","An atomic write prevents an order from being stored without its recorded key."]]
  },
  {
    title:["Desplegar por etapas","Roll out in stages"],
    steps:[["Medí la tasa de errores de la versión actual y fijá un umbral.","Measure the current version’s error rate and set a threshold."],["Enviá una fracción del tráfico a la nueva versión.","Send a fraction of traffic to the new version."],["Compará los errores de ese grupo con el umbral definido.","Compare errors in that group with the threshold."],["Si la comparación pasa, dirigí todo el tráfico a la nueva versión.","If the comparison passes, send all traffic to the new version."],["Comprobá la tasa de errores con el tráfico completo.","Check the error rate under full traffic."]],
    reasons:[["El umbral se fija antes de mirar los resultados del despliegue de prueba.","Set the threshold before looking at the trial rollout results."],["Lo que funciona con tráfico parcial todavía debe comprobarse bajo carga completa.","Behavior under partial traffic still needs checking at full load."]]
  },
  {
    title:["Ampliar un esquema sin romper la versión anterior","Expand a schema without breaking the old version"],
    steps:[["Agregá la columna nueva permitiendo valores nulos.","Add the new column and allow null values."],["Desplegá la versión que escribe ambos campos y lee el nuevo con respaldo en el anterior.","Deploy the version that writes both fields and reads the new one with a fallback to the old one."],["Completá el campo nuevo en los registros históricos sin sobrescribir valores ya presentes.","Backfill the new field without overwriting values already present."],["Verificá que el campo nuevo tiene completos los registros requeridos.","Verify that the new field is populated for all required records."],["Cambiá la lectura al campo nuevo solamente.","Switch reads to the new field alone."]],
    reasons:[["Escribir ambos campos antes del relleno permite que los registros nuevos también queden cubiertos.","Writing both fields before backfilling ensures that new records are covered too."],["No retires el respaldo de lectura hasta comprobar los datos nuevos.","Do not remove the read fallback until the new data has been checked."]]
  },
  {
    title:["Renovar una credencial sin perder servicio","Rotate a credential without losing service"],
    steps:[["Creá una credencial nueva con los permisos mínimos necesarios.","Create a new credential with the minimum necessary permissions."],["Configurá una instancia de prueba para usar la nueva credencial.","Configure a test instance to use the new credential."],["Probá desde esa instancia la operación que depende de la credencial.","Test the dependent operation from that instance."],["Actualizá todas las instancias restantes y verificá que usan la credencial nueva.","Update the remaining instances and verify that they use the new credential."],["Revocá la credencial anterior.","Revoke the old credential."]],
    reasons:[["La instancia de prueba permite verificar permisos antes de cambiar todo el servicio.","The test instance checks permissions before changing the entire service."],["Revocar demasiado pronto deja sin acceso a las instancias que todavía usan el valor anterior.","Revoking too soon breaks instances still using the old value."]]
  },
  {
    title:["Reducir una consulta lenta","Speed up a slow query"],
    steps:[["Registrá duración y plan de ejecución con datos de prueba representativos.","Record runtime and the execution plan with representative test data."],["Elegí una mejora a partir del cuello de botella que mostró el plan.","Choose an improvement based on the bottleneck shown by the plan."],["Aplicá esa mejora al entorno de prueba.","Apply the improvement to the test environment."],["Repetí la medición con los mismos datos y parámetros.","Repeat the measurement with the same data and parameters."],["Compará ambos tiempos y confirmá que las filas devueltas no cambiaron.","Compare both runtimes and confirm that the returned rows are unchanged."]],
    reasons:[["El diagnóstico precede al cambio: un índice no arregla todos los problemas.","Diagnose before making changes: an index does not fix every problem."],["Un tiempo menor no cuenta como mejora si la consulta ahora devuelve otras filas.","Faster is not an improvement if the query now returns different rows."]]
  },
  {
    title:["Rastrear un error entre dos servicios","Trace an error across two services"],
    steps:[["Asigná un identificador a la solicitud al entrar en el primer servicio.","Assign an ID when the request reaches the first service."],["Reenviá ese identificador al segundo servicio junto con la solicitud.","Forward that ID with the request to the second service."],["Registrá el identificador con el error cuando falla el segundo servicio.","Log the ID with the error when the second service fails."],["Buscá el mismo identificador en los registros para reconstruir el recorrido.","Look up the same ID in the logs to reconstruct the request path."]],
    reasons:[["Los dos servicios necesitan compartir el mismo identificador para relacionar sus eventos.","Both services need the same ID to link their events."],["El identificador permite investigar sin guardar el cuerpo completo de la solicitud.","The ID supports investigation without logging the entire request body."]]
  },
  {
    title:["Aprobar y guardar un reporte con un agente","Review and save a report with an agent"],
    steps:[["Dale al agente la fuente permitida y el formato que debe usar.","Give the agent the allowed source and the required format."],["Pedile un borrador con las cifras y sus referencias.","Ask for a draft with the figures and their references."],["Revisá las cifras del borrador contra la fuente.","Check the draft figures against the source."],["Guardá la versión revisada como informe definitivo.","Save the reviewed version as the final report."]],
    reasons:[["La fuente y el formato limitan lo que el agente usa y lo que entrega.","The source and format limit what the agent uses and produces."],["El borrador es revisable; no debe confundirse con el informe definitivo.","The draft can be reviewed; it is not the final report."]]
  },
  {
    title:["Procesar una tarea con una cola","Process a job through a queue"],
    steps:[["Poné la tarea en la cola con un identificador.","Put the job on the queue with an ID."],["Hacé que un trabajador reserve esa tarea.","Have a worker claim that job."],["Ejecutá la tarea y guardá su resultado de forma duradera.","Run the job and store its result durably."],["Confirmá a la cola que la tarea terminó.","Acknowledge to the queue that the job is done."]],
    reasons:[["Reservar primero permite que el trabajador tenga una tarea concreta para procesar.","Claiming first gives the worker a specific job to process."],["Confirmar después de guardar minimiza el riesgo de perder un resultado si el trabajador se interrumpe.","Acknowledging after storage reduces the risk of losing a result if the worker stops."]]
  },
  {
    title:["Probar el aislamiento de dos cuentas","Test isolation between two accounts"],
    steps:[["Creá dos cuentas de prueba y un registro privado para la primera.","Create two test accounts and a private record for the first one."],["Iniciá sesión como la segunda cuenta.","Sign in as the second account."],["Intentá abrir el registro de prueba desde la segunda cuenta.","Try to open the test record from the second account."],["Comprobá que se denegó el acceso y no se devolvió ningún dato del registro.","Verify that access was denied and no record data was returned."]],
    reasons:[["El registro debe pertenecer a otra cuenta para que la prueba verifique aislamiento.","The record must belong to a different account for the test to measure isolation."],["Una respuesta de denegación no alcanza si también trae datos privados.","A denial is not enough if the response still contains private data."]]
  },
  {
    title:["Reproducir y corregir un error de interfaz","Reproduce and fix a UI bug"],
    steps:[["Anotá la pantalla, el tamaño de ventana y la acción que disparó el fallo.","Record the screen, viewport size and action that triggered the bug."],["Convertí esos pasos en una prueba y comprobá que falla en la versión actual.","Turn those steps into a test and confirm that it fails on the current version."],["Corregí la causa en el componente afectado.","Fix the cause in the affected component."],["Ejecutá la misma prueba y comprobá que ahora pasa.","Run the same test and confirm that it now passes."]],
    reasons:[["Ver fallar la prueba demuestra que reproduce el problema informado.","Seeing the test fail shows that it reproduces the reported problem."],["Usar la misma prueba permite separar una corrección real de un cambio de condiciones.","Using the same test distinguishes a real fix from a change in conditions."]]
  },
  {
    title:["Actualizar una traducción sin perder variables","Update a translation without losing variables"],
    steps:[["Identificá la clave de traducción y anotá los marcadores del texto fuente.","Find the translation key and note the placeholders in the source text."],["Escribí la traducción conservando todos los marcadores requeridos.","Write the translation while keeping all required placeholders."],["Cargá el idioma y renderizá la pantalla con valores de ejemplo.","Load the language and render the screen with sample values."],["Verificá que los valores aparecen y que el texto cabe en móvil.","Check that the values appear and the text fits on mobile."]],
    reasons:[["Un marcador como {name} no se traduce: se reemplaza por un dato al mostrar el mensaje.","A placeholder such as {name} is not translated: it is replaced with real data when displayed."],["Mirar la pantalla final descubre fallos que el archivo de traducción por sí solo no revela.","Looking at the rendered screen reveals problems the translation file alone cannot show."]]
  },
  {
    title:["Explicar un incidente en inglés sin inventar","Explain an incident in English without guessing"],
    steps:[["Anotá el síntoma y el impacto que confirmó el equipo.","Write down the symptom and impact confirmed by the team."],["Separá el hallazgo verificado de la hipótesis.","Separate the verified finding from the hypothesis."],["Redactá la actualización en inglés: estado, impacto y próximo paso.","Draft the update in English: status, impact and next step."],["Compará cada afirmación con las notas anteriores y quitá cualquier certeza no respaldada.","Compare each statement against the earlier notes and remove any unsupported certainty."]],
    reasons:[["«We are investigating» sirve para una causa todavía desconocida; «We confirmed» exige evidencia.","“We are investigating” fits an unknown cause; “We confirmed” requires evidence."],["La revisión conserva la precisión técnica sin hacer que el inglés suene rebuscado.","Reviewing the update preserves technical accuracy without making the English sound complicated."]]
  }
];
