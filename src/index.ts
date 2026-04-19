import { Command } from 'commander';
import pc from 'picocolors';
import { registerCommands } from './commands/index.js';

const banner = pc.cyan(
  String.raw`
$$$$$$$\                  $$\                      $$\           $$$$$$$$\                           $$\                                               $$$$$$\   $$\       $$$$$$\ 
$$  __$$\                 $$ |                     $$ |          \__$$  __|                          $$ |                                              $$  __$$\ $$ |      \_$$  _|
$$ |  $$ |$$\   $$\  $$$$$$$ | $$$$$$\   $$$$$$\ $$$$$$\            $$ | $$$$$$\  $$$$$$\   $$$$$$$\ $$ |  $$\  $$$$$$\   $$$$$$\                      $$ /  \__|$$ |        $$ |  
$$$$$$$\ |$$ |  $$ |$$  __$$ |$$  __$$\ $$  __$$\\_$$  _|           $$ |$$  __$$\ \____$$\ $$  _____|$$ | $$  |$$  __$$\ $$  __$$\       $$$$$$\       $$ |      $$ |        $$ |  
$$  __$$\ $$ |  $$ |$$ /  $$ |$$ /  $$ |$$$$$$$$ | $$ |             $$ |$$ |  \__|$$$$$$$ |$$ /      $$$$$$  / $$$$$$$$ |$$ |  \__|      \______|      $$ |      $$ |        $$ |  
$$ |  $$ |$$ |  $$ |$$ |  $$ |$$ |  $$ |$$   ____| $$ |$$\          $$ |$$ |     $$  __$$ |$$ |      $$  _$$<  $$   ____|$$ |                          $$ |  $$\ $$ |        $$ |  
$$$$$$$  |\$$$$$$  |\$$$$$$$ |\$$$$$$$ |\$$$$$$$\  \$$$$  |         $$ |$$ |     \$$$$$$$ |\$$$$$$$\ $$ | \$$\ \$$$$$$$\ $$ |                          \$$$$$$  |$$$$$$$$\ $$$$$$\ 
\_______/  \______/  \_______| \____$$ | \_______|  \____/          \__|\__|      \_______| \_______|\__|  \__| \_______|\__|                           \______/ \________|\______|
                              $$\   $$ |                                                                                                                                           
                              \$$$$$$  |                                                                                                                                           
                               \______/                                                                                                                                            
`,
);

const program = new Command();

console.log(`${banner}\n`);

program
  .name('budget')
  .description('Local-first CLI budget tracker')
  .version('1.0.0')
  .addHelpText(
    'after',
    `\n${pc.bold('Examples:')}\n` +
      `  $ budget add --amount 12.50 --type expense --category Food --description "Lunch"\n` +
      `  $ budget list --month 2026-04\n` +
      `  $ budget summary --month 2026-04\n` +
      `  $ budget set-budget --category Food --limit 300 --month 2026-04\n` +
      `  $ budget delete abc123\n`,
  );

registerCommands(program);

program.parseAsync(process.argv).catch((error) => {
  console.error(
    pc.red(error instanceof Error ? error.message : 'Unknown error'),
  );
  process.exitCode = 1;
});
