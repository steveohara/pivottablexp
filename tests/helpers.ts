/** Resolves with the result of create(), once the UI it creates has rendered its table */
export function refreshed(create: (onRefresh: () => void) => JQuery): Promise<JQuery> {
  return new Promise((resolve) => {
    const table: JQuery = create(() => resolve(table));
  });
}
