import type { ApiClient } from "@app/api";
import type { ChoiceGroupReader } from "@app/application";
import type { ChoiceGroup } from "@app/domain";

export class ApiChoiceGroupRepository implements ChoiceGroupReader {
  constructor(private readonly client: ApiClient) {}

  async list(): Promise<ChoiceGroup[]> {
    const { data, error } = await this.client.GET("/choice-groups");
    if (error) throw new Error(error.message);
    if (!data) throw new Error("A API não devolveu a lista de grupos.");
    return data.items.map(({ id, title, templateIds }) => ({ id, title, templateIds }));
  }
}
