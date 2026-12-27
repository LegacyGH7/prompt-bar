import { expect, test } from 'claude-code/testing'
import { changed, lost } from '../hooks/fix'
import { clean } from '../hooks/master'

test('an amount in other words is no lost number', () => {
  for (const [draft, text] of [['manda 2x pro mesmo cliente', 'manda em dobro pro mesmo cliente'], ['theres 2 buttons that say save', 'Keep both Save buttons'], ['theres 2 buttons that say save. actually keep both', 'Keep both Save buttons'], ['arriendo 650 mil al mes', 'cuesta $650.000 al mes'], ['tenemos 18 millones de pesos', 'Tenemos 18.000.000 de pesos'], ['about 5k users', 'about 5,000 users']] as const) expect(lost(draft, text, true)).toBe(undefined)
})
test('and one that is gone is still named', () => {
  for (const [draft, text] of [['use 2 columns and send it twice', 'Use columns and send it twice', '2'], ['wait 3 seconds', 'Wait a bit, then check both pages', '3'], ['tenemos 18 millones de pesos', 'Tenemos mucho dinero', '18'], ['arriendo 650 mil al mes', 'cuesta $65.000 al mes', '650'], ['about 5k users', 'about 9,000 users', '5'], ['the 2 buttons', 'the buttons', '2']] as const) expect(lost(draft, text, true)).not.toBe(undefined)
  expect(lost('arriendo 650 mil al mes', 'arriendo 650.000 al mes')).not.toBe(undefined)
})
test('"nao" typed without its accent is a no already', () => {
  expect(changed('troca o texto do botao?? nao mexe no layout pfv', 'Troca o texto do botão? Não mexe no layout, pfv.')).toBe(undefined)
  expect(changed('mexe no layout pfv', 'Não mexe no layout, pfv.')).toBe('forbids')
  expect(changed('nao mexe no layout pfv', 'Mexe no layout, pfv.')).toBe('allows')
})
test('a 2 that is gone is named, whatever else comes twice', () => {
  for (const [draft, text] of [['wait 2 minutes between emails', 'Wait between emails, and make sure nobody gets the same email twice.'], ['give me 2 names for the cafe', 'Give me names for the cafe. Check that none is a duplicate of an existing cafe.'], ['show 2 photos per row on the gallery page', 'Show photos in rows on the gallery page. Check both desktop and mobile.'], ['book a table for 2 people on friday at 7', 'Book a table on Friday at 7. Check both the restaurant site and the phone line.'], ['me da 2 ideias de nome pra minha loja', 'Me dá ideias de nome pra minha loja. Olha o nome dos concorrentes antes.']] as const) expect(lost(draft, text, true)).toBe('2')
  for (const [draft, text] of [['i go to the gym 2 times a week, make me a plan', 'Make me a gym plan for training twice a week.'], ['ich trainiere 2 mal pro woche', 'Plan für zweimal Training pro Woche.'], ['compare the 2 pics', 'Compare both pictures.'], ['merge the 2 csvs', 'Merge both CSV files.'], ['theres 2 diffrent butons that say save', 'Both buttons say Save.'], ['faz 2 copias do contrato', 'Faz duas cópias do contrato.'], ['mach 2 kopien vom vertrag', 'Mach zwei Kopien vom Vertrag.'], ['theres 2 diffrent buttons that say save', 'Keep both buttons that say save']] as const) expect(lost(draft, text, true)).toBe(undefined)
})
test('1.5k and 1.5 million may be written out', () => {
  for (const [draft, text] of [['budget 1.5k for the party', 'Budget is 1,500 for the party.'], ['1.5 million rows', 'There are 1,500,000 rows.'], ['budget 1,5k für die feier', 'Das Budget für die Feier ist 1.500 Euro.']] as const) expect(lost(draft, text, true)).toBe(undefined)
  expect(lost('budget 1.5k for the party', 'Budget is 15,000 for the party.', true)).toBe('1.5')
})
test('"right" mended to "write" is no word of its own', () => {
  for (const [draft, text] of [['check line 57 thers a dropna there i didnt right', "Check line 57. There's a dropna there I didn't write."], ['she allways rights the wrong date in the form', 'She always writes the wrong date in the form.']] as const) expect(changed(draft, text)).toBe(undefined)
})
const FACTS: [string, string][] = [['npm run build fails on ci but not on my machine', 'Why does npm run build fail on CI while passing locally?'], ['login works on desktop but not on mobile, find out why', 'Find out why login fails on phones while desktop is fine.'], ['it works in chrome but not in safari. fix the date picker', 'Fix the date picker, which breaks in Safari only.'], ['works on my laptop but not my phone', 'Find out why it breaks on the phone only.']]
const LIMITS: [string, string][] = [['make the banner work on desktop but not on mobile', 'Show the banner on desktop.'], ['run the migration on staging but not on prod', 'Run the migration on staging.'], ['make sure it works in chrome but not in safari', 'Get it working in Chrome.'], ['build a timer app, it runs in the background but not when the phone is locked', 'Build a timer app that runs in the background.'], ['set up a cron job, runs on weekdays but not on weekends', 'Set up a cron job for weekdays.'], ['users can edit but not delete posts', 'Let users edit posts.']]
test('"works here but not there" is not put back as a limit, and a real limit is', () => {
  for (const [draft, text] of FACTS) expect(clean(text, draft, 'master')).toBe(text)
  for (const [draft, text] of LIMITS) expect(clean(text, draft, 'master')).toMatch(/not (?:on|in|when|delete)/)
})

test('a lost 2 or amount is named, whatever is doubled, paired or repeated beside it', () => {
  for (const [draft, text] of [["book 2 double rooms for friday", "Book double rooms for Friday."], ["delete 2 duplicate rows in the sheet", "Delete the duplicate rows in the sheet."], ["write 2 tests for the login page", "Write tests for the login page. Double check the tests pass."], ["give me 2 options for the layout", "Give me layout options. Double check the options work on mobile."], ["pair the 2 headphones with my laptop", "Pair the headphones with my laptop."], ["duplicate the 2 slides at the end", "Duplicate the slides at the end."], ["show 2 columns on mobile", "Show columns on mobile. Keep both colors."], ["use a 2 pixel border", "Use a border and double the pixel density"], ["retry 2 times if the payment fails", "Retry if the payment fails, and make sure no duplicate charge is made."], ["run the script 2 times and send me the output", "Run the script, then double check the output and send it to me."], ["send the reminder 2 times", "Send the reminder. Nobody should get a duplicate."]] as [string, string][]) expect(`${draft}: ${lost(draft, text, true)}`).toBe(`${draft}: 2`)
  for (const [draft, text] of [["5k for rent and 5k for food", "5,000 for rent, and money for food."], ["our balance went to -5k, plot it", "Plot the balance, which went to 5,000."], ["export in 4k, 4000 files", "Export 4000 files"]] as [string, string][]) expect(lost(draft, text, true)).not.toBe(undefined)
  for (const [draft, text] of [["5k for rent and 5k for food", "5,000 for rent and 5k for food."], ["our balance went to -5k, plot it", "Plot the balance, which went to -5,000."], ["we have 5k users", "We have 5000 users."], ["a $1.5k budget", "A budget of $1,500."]] as [string, string][]) expect(`${draft}: ${lost(draft, text, true)}`).toBe(`${draft}: undefined`)
})
test('"right" that is still there, or stood elsewhere, excuses no new "write"', () => {
  for (const [draft, text] of [["the right menu is broken fix it", "The right menu is broken. Write a fix."], ["align the text right in the header", "Write the text in the header."]] as [string, string][]) expect(changed(draft, text)).toBe('added')
})
test('"but not" after an order is a limit, also beside "fails" and "passes"', () => {
  for (const [draft, text] of [["alert me when the site fails but not on weekends", "Alert me when the site fails."], ["send me an email when the build fails but not on weekends", "Email me when the build fails."], ["deploy when ci passes but not on fridays", "Deploy when CI passes."], ["restart the server if it crashes but not during a backup", "Restart the server if it crashes."], ["remove the failed uploads but not the pending ones", "Remove the failed uploads."], ["delete old test runs but not the ones from today", "Delete old test runs."], ["archive all failed orders but not the refunded ones", "Archive all failed orders."], ["retry failed jobs but not the cancelled ones", "Retry failed jobs."], ["the menu opens on hover but not on click", "The menu opens on hover."]] as [string, string][]) expect(clean(text, draft, 'master')).toMatch(/but not/)
})
test('Portuguese typed without accents: what is wrong stays out, a ban comes back', () => {
  for (const [draft, text] of [["pq o pagamento nao passa", "Descubra por que o pagamento falha."], ["cliente nao recebe email, ve o que é", "Veja por que o email falha para o cliente."], ["nao sei pq o app trava, investiga", "Investigue por que o app trava."]] as [string, string][]) expect(clean(text, draft, 'master')).toBe(text)
  for (const [draft, text, ban] of [["muda a cor. nao apague meus arquivos", "Muda a cor do botão.", "Nao apague meus arquivos"], ["cambia el color. jamas borres mis archivos", "Cambia el color del botón.", "Jamas borres mis archivos"]] as [string, string, string][]) expect(clean(text, draft, 'master')).toContain(ban)
})
test('one "two" stands for one 2, an amount is named as typed, and "because" and "whoever" hide no limit', () => {
  for (const [draft, text] of [["book 2 rooms for 2 nights", "Book two rooms."], ["make 2 tables with 2 columns", "Make two tables with columns."], ["give me 2 recipes for 2 people", "Give me two recipes."]] as [string, string][]) expect(lost(draft, text, true)).toBe('2')
  expect(lost('5k for rent and 5k for food', '5,000 for rent, and money for food.', true)).toBe('5k')
  expect(lost('1.5k for food and 1.5k for rent', '1,500 for food, and rent.', true)).toBe('1.5k')
  for (const [draft, text, limit] of [["hazlo corto, porque no puede pasar de 100 palabras", "Hazlo corto.", "100 palabras"], ["arregla el error, porque es produccion no borres nada", "Arregla el error.", "no borres nada"], ["faz curto, pq não pode passar de 100 palavras", "Faz curto.", "100 palavras"], ["remind everyone who passed but not the interns", "Remind everyone who passed.", "but not the interns"], ["redeploy whatever failed but not on production", "Redeploy whatever failed.", "but not on production"]] as [string, string, string][]) expect(clean(text, draft, 'master')).toContain(limit)
})
test('a limit with a comma in its number comes back whole', () => {
  for (const [rule, said] of [['Spend at most 10,000 Tripo credits.', 'Spend at most 10,000 Tripo credits.'], ['Never go over 1,500 words.', 'Never go over 1,500 words.'], ['max 1,000,000 rows, no new libs', 'Max 1,000,000 rows.\nNo new libs.']] as const) expect(clean('Check the whole project.', `Review the project. ${rule}`, 'master')).toBe(`Check the whole project.\n\n${said}`)
})
test('a forgotten point under "Do not:" comes back with its "do not"', () => {
  for (const [draft, text, said] of [
    ['Fix the page.\n\nDo not:\n- push\n- rename files\n- add emojis', 'Fix the whole page. Do not push.', 'Do not rename files.\nDo not add emojis.'],
    ['Fix the page.\n## Do not touch\n- config.json\n- the footer', 'Fix the whole page.', 'Do not touch config.json.\nDo not touch the footer.'],
    ['Fix the page.\n\nDo not:\n- delete files without asking me first\n- push until I approve', 'Fix the whole page.', 'Do not delete files without asking me first.\nDo not push until I approve.'],
    ['Fix the page.\n\nAsk me before:\n- deleting files', 'Fix the whole page.', 'Ask me before deleting files.'],
  ] as const) expect(clean(text, draft, 'master')).toBe(`${text}\n\n${said}`)
  expect(clean('Fix the page. Do not push or rename files.', 'Fix the page.\n\nDo not:\n- push\n- rename files', 'master')).toBe('Fix the page. Do not push or rename files.')
})
test('a "Do not:" list in the rewrite gives no leave', () => {
  const [draft, text] = ['fix it, dont merge anything and ask me before deleting files', 'Fix it.\n\nDo not:\n- merge anything\n- delete files without asking me first']
  expect(clean(text, draft, 'master')).toBe(text)
  expect(clean('Fix it. Do not merge anything. Delete files without asking me.', draft, 'master')).toBe('')
})
test('the word "constructor" is a word like any other', () => {
  expect(() => changed('the constructor is broken', 'the class is broken')).not.toThrow()
})
