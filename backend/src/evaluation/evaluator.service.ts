import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Segment } from '../segments/segment.entity';
import { SegmentRule } from '../segments/segment-rule.entity';

/**
 * EvaluatorService
 *
 * სეგმენტის წესებს SQL query-ად გარდაქმნის და უშვებს.
 * შედეგი: Set<clientId> — ყველა კლიენტი, ვინც ახლა
 * აკმაყოფილებს სეგმენტის პირობებს.
 *
 * Design decision: SQL-ში ვთვლით (vs. appCode-ში)
 *   + სწრაფია დიდ მოცულობაზე
 *   + EXCEPT / INTERSECT პირდაპირ SQL-ში → delta query-ც მარტივია
 *   - rule logic DB-ში ჩაიმარხა — trade-off: ამ ამოცანისთვის
 *     წესები საკმარისად stable-ია
 */
@Injectable()
export class EvaluatorService {
  private readonly logger = new Logger(EvaluatorService.name);

  constructor(private readonly dataSource: DataSource) {}

  /**
   * სეგმენტის ყველა წესის პირობებს გამოთვლის და
   * დამაკმაყოფილებელი client_id-ების სიას დააბრუნებს.
   *
   * ყველა წესი AND-ით გაერთიანდება (INTERSECT).
   * თუ in_segment წესია, recursive-ად ითვლება.
   */
  async evaluate(segment: Segment): Promise<Set<string>> {
    if (!segment.rules || segment.rules.length === 0) {
      return new Set();
    }

    // თითოეული წესისთვის client_id SELECT-ს ვაწყობთ
    // შემდეგ INTERSECT-ით ვაერთებთ
    const subqueries: string[] = [];
    const params: any[] = [];
    let paramIdx = 1;

    for (const rule of segment.rules) {
      const { sql, newParams, nextIdx } = this.buildRuleSQL(
        rule, paramIdx,
      );
      subqueries.push(sql);
      params.push(...newParams);
      paramIdx = nextIdx;
    }

    const fullQuery = subqueries.join('\nINTERSECT\n');

    this.logger.debug(`Evaluating segment "${segment.name}"\n${fullQuery}`);

    const rows: { client_id: string }[] = await this.dataSource.query(
      fullQuery, params,
    );

    return new Set(rows.map((r) => r.client_id));
  }

  /**
   * SQL subquery ერთი წესისთვის.
   * დააბრუნებს (sql, params, nextParamIndex).
   */
  private buildRuleSQL(
    rule: SegmentRule,
    paramIdx: number,
  ): { sql: string; newParams: any[]; nextIdx: number } {
    switch (rule.ruleType) {

      // ბოლო N დღეში ≥1 ტრანზაქცია
      case 'transaction_days': {
        const days = Number(rule.value);
        const sql = `
          SELECT DISTINCT client_id
          FROM transactions
          WHERE occurred_at >= NOW() - INTERVAL '${days} days'
        `;
        return { sql, newParams: [], nextIdx: paramIdx };
      }

      // ბოლო N დღეში ჯამი ≥ X
      case 'min_spent_days': {
        const { amount, days } = rule.value as { amount: number; days: number };
        const sql = `
          SELECT client_id
          FROM transactions
          WHERE occurred_at >= NOW() - INTERVAL '${days} days'
          GROUP BY client_id
          HAVING SUM(amount) >= ${amount}
        `;
        return { sql, newParams: [], nextIdx: paramIdx };
      }

      // N+ დღეში ტრანზაქცია არ ყოფილა
      case 'no_activity_days': {
        const days = Number(rule.value);
        const sql = `
          SELECT id AS client_id
          FROM clients
          WHERE id NOT IN (
            SELECT DISTINCT client_id
            FROM transactions
            WHERE occurred_at >= NOW() - INTERVAL '${days} days'
          )
        `;
        return { sql, newParams: [], nextIdx: paramIdx };
      }

      // კლიენტი სხვა სეგმენტის snapshot-შია
      // (კასკადური ჯაჭვი: in_segment → snapshot ცხრილი)
      case 'in_segment': {
        const refSegId = typeof rule.value === 'string'
          ? rule.value.replace(/"/g, '')
          : rule.value;
        const sql = `
          SELECT client_id
          FROM segment_snapshots
          WHERE segment_id = '${refSegId}'
        `;
        return { sql, newParams: [], nextIdx: paramIdx };
      }

      default:
        this.logger.warn(`Unknown rule type: ${rule.ruleType}`);
        return {
          sql: 'SELECT id AS client_id FROM clients WHERE FALSE',
          newParams: [],
          nextIdx: paramIdx,
        };
    }
  }
}
