WITH sales AS (
 SELECT product,market,qty,qty*price AS revenue,cost,
        commission+shipping+ads AS fees
 FROM events WHERE market<>'' AND day BETWEEN ? AND ?
)
SELECT product,market,sum(qty) units,sum(revenue) revenue,sum(cost) cost,
 sum(fees) fees,sum(revenue-cost-fees) profit
FROM sales GROUP BY product,market;
