# budget-cli

![CLI banner](assets/banner.png)

Local-first CLI budget tracker built with TypeScript.

## Install

```bash
npm install
npm run build
```

## Run (dev)

```bash
npm run dev -- --help
npm run dev -- add
```

## Link and use globally

```bash
npm link
budget --help
```

## Example commands

Add an expense interactively:

```bash
budget add
```

Add an income with flags:

```bash
budget add --amount 2500 --type income --category Salary --description "April paycheck" --date 2026-04-01
```

List all transactions:

```bash
budget list
```

List only expenses in a month:

```bash
budget list --month 2026-04 --type expense
```

Set a monthly budget:

```bash
budget set-budget --category Food --limit 300 --month 2026-04
```

Show summary:

```bash
budget summary --month 2026-04
```

Delete a transaction:

```bash
budget delete abc123
```

## Expected output samples

Add:

```
Added expense transaction with ID ab12cd34.
```

List (example):

```
ID       Date        Type     Category  Amount  Description
-------- ----------  -------  --------  ------  -----------
ab12cd34 2026-04-01  expense  Food      -12.50  Lunch
xy98zt76 2026-04-01  income   Salary    +2500.00 April paycheck

Total: 2487.50
```

Summary (example):

```
Overall totals
Income:  2500.00
Expense: 12.50
Balance: 2487.50

Summary for 2026-04
Income:  2500.00
Expense: 12.50
Balance: 2487.50

Budget utilization
Category  Limit   Spent  Remaining  Used %
--------  ------  -----  ---------  ------
Food      300.00  12.50  287.50     4.2%
```

## Data storage

Data is stored in a local JSON file at:

- Windows: %USERPROFILE%\.budget\transactions.json
- macOS/Linux: ~/.budget/transactions.json

Note: this data file lives outside the project folder, so it will not be committed to Git.
