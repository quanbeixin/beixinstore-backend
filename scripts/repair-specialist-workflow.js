const pool = require('../utils/db')
const { filterTemplateGraphByParticipantRoles, buildGraphMaps } = require('../utils/projectTemplateWorkflowGraph')

async function main() {
  const apply = process.argv.includes('--apply')
  const conn = await pool.getConnection()
  try {
    await conn.beginTransaction()
    const [[demand]] = await conn.query('SELECT template_id FROM work_demands WHERE id = ? FOR UPDATE', ['REQ855'])
    if (!demand) throw new Error('REQ855 not found')
    const [[template]] = await conn.query('SELECT node_config FROM project_templates WHERE id = ? FOR UPDATE', [demand.template_id])
    const graph = typeof template.node_config === 'string' ? JSON.parse(template.node_config) : template.node_config
    const keys = new Set(graph.nodes.map(node => node.node_key))
    const additions = [
      ['BIGDATA_PLAN', 'NODE_5'], ['ALGORITHM_PLAN', 'NODE_5'],
      ['BIGDATA_DEV', 'RD_SUBMIT_TEST'], ['ALGORITHM_DEV', 'RD_SUBMIT_TEST'],
    ]
    for (const [from, to] of additions) {
      if (!keys.has(from) || !keys.has(to)) throw new Error(`Missing template node: ${from} / ${to}`)
      if (!graph.edges.some(edge => edge.from === from && edge.to === to)) graph.edges.push({ from, to })
    }
    await conn.query('UPDATE project_templates SET node_config = ? WHERE id = ?', [JSON.stringify(graph), demand.template_id])
    const [instances] = await conn.query('SELECT id FROM wf_process_instances WHERE biz_type = ? AND biz_id = ? FOR UPDATE', ['DEMAND', 'REQ855'])
    for (const instance of instances) {
      const [nodes] = await conn.query('SELECT id,node_key,remark FROM wf_process_instance_nodes WHERE instance_id = ? FOR UPDATE', [instance.id])
      const existingKeys = new Set(nodes.map(node => node.node_key))
      // Project onto existing nodes, preserving all historical task/status data.
      const projected = structuredClone(graph)
      for (const node of projected.nodes) node.participant_roles = existingKeys.has(node.node_key) ? [] : ['__OMITTED__']
      const filtered = filterTemplateGraphByParticipantRoles(projected, ['FRONTEND_DEV', 'BACKEND_DEV'])
      const maps = buildGraphMaps(filtered)
      for (const node of nodes) {
        const meta = typeof node.remark === 'string' ? JSON.parse(node.remark || '{}') : node.remark || {}
        meta.outgoing_keys = maps.outgoingMap.get(node.node_key) || []
        meta.incoming_keys = maps.incomingMap.get(node.node_key) || []
        await conn.query('UPDATE wf_process_instance_nodes SET remark = ? WHERE id = ?', [JSON.stringify(meta), node.id])
      }
      console.log(JSON.stringify({ instance_id: instance.id, nodes: nodes.length, edges: filtered.edges }))
    }
    if (apply) await conn.commit()
    else await conn.rollback()
    console.log(apply ? 'Applied' : 'Dry run; rolled back')
  } catch (error) {
    await conn.rollback()
    throw error
  } finally {
    conn.release()
    await pool.end()
  }
}
main().catch(error => { console.error(error.message); process.exitCode = 1 })
