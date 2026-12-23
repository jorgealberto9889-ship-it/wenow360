// Trato según el sexo que la persona indicó en la primera pregunta. Sin arrobas ni «o/a»: si prefirió no responder (o
// aún no se sabe), se usa una frase neutra.
export const byGender = (sex: string | null | undefined, male: string, female: string, neutral: string) =>
  sex === "male" ? male : sex === "female" ? female : neutral;
